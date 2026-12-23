import type { TeddyCloudApi } from "../../api";
import { generateUUID } from "../ids/generateUUID";

type Api = Pick<TeddyCloudApi, "apiPostTeddyCloudRaw" | "apiPostTeddyCloudFormDataRaw">;

const LIBRARY = "special=library";

/** Errors of a proxy in front of TeddyCloud that gave up waiting. */
const PROXY_ERRORS = [502, 503, 504];

/** The server does not encode to a file that exists, it says so before it starts. */
const ALREADY_EXISTS = /^File .* already exists!$/;

const check = async (response: Response) => {
    if (!response.ok) {
        throw new Error((await response.text()).trim() || `HTTP ${response.status}`);
    }
};

/** Which of the files, counted from 0, do not simply start a track of their own. */
export interface EncodeTracks {
    /** files that continue the track of the file before them */
    join?: number[];
    /** files whose chapters become tracks */
    chapters?: number[];
}

/**
 * Where the choices made per file end up in the list of files sent.
 * The server counts the sources from 0, and the first one cannot be joined.
 */
export function encodeTracks(
    sources: { uid: string; name: string }[],
    { joined, chapters }: { joined: string[]; chapters: string[] },
): EncodeTracks {
    const indexes = (uids: string[]) =>
        sources.flatMap(({ uid }, index) => (uids.includes(uid) ? [index] : []));
    return {
        join: indexes(joined).filter((index) => index > 0),
        // a TAF has no chapters the server could read
        chapters: indexes(chapters).filter(
            (index) => !sources[index].name.toLowerCase().endsWith(".taf"),
        ),
    };
}

/**
 * Uploads the files as they are and lets TeddyCloud encode them to the TAF `target` in the library.
 * Decoding them in the browser takes more than 50 MB of memory per minute of stereo audio, too much
 * for long files on a phone.
 *
 * A TAF that exists stays until the new one is complete.
 */
export const encodeOnServer = async (
    api: Api,
    files: File[],
    target: string,
    onUpload: (file: File) => void,
    onEncode: () => void,
    tracks: EncodeTracks = {},
): Promise<void> => {
    const directory = `/encoder_upload_${generateUUID()}`;
    const uploaded: string[] = [];
    let inUse = false; // the directory still has something that is needed

    await check(await api.apiPostTeddyCloudRaw(`/api/dirCreate?${LIBRARY}`, directory));
    try {
        for (const file of files) {
            onUpload(file);
            // own names, as two files can have the same one
            const extension = file.name.match(/\.\w+$/)?.[0] ?? "";
            const name = `${uploaded.length + 1}${extension}`;
            const formData = new FormData();
            formData.append("file", file, name);
            uploaded.push(`${directory}/${name}`);
            await check(
                await api.apiPostTeddyCloudFormDataRaw(
                    `/api/fileUpload?${LIBRARY}&path=${encodeURIComponent(directory)}`,
                    formData,
                ),
            );
        }

        const sources = uploaded.map((path) => `source=${encodeURIComponent(path)}`);
        // the first file has no file before it to continue
        const join = (tracks.join ?? []).filter((index) => index > 0 && index < files.length);
        const chapters = (tracks.chapters ?? []).filter(
            (index) => index >= 0 && index < files.length,
        );
        const parameters = [
            ...sources,
            ...join.map((index) => `join=${index}`),
            ...chapters.map((index) => `chapters=${index}`),
        ];
        const encodeTo = async (path: string) => {
            // without an answer, e.g. as the phone went to sleep, the server still encodes the files
            inUse = true;
            const response = await api.apiPostTeddyCloudRaw(
                `/api/fileEncode?${LIBRARY}`,
                [...parameters, `target=${encodeURIComponent(path)}`].join("&"),
            );
            inUse = PROXY_ERRORS.includes(response.status);
            await check(response);
        };

        onEncode();
        try {
            await encodeTo(target);
        } catch (error) {
            if (!(error instanceof Error && ALREADY_EXISTS.test(error.message))) throw error;

            const encoded = `${directory}/new_${target.split("/").pop()}`;
            uploaded.push(encoded);
            await encodeTo(encoded);
            await check(await api.apiPostTeddyCloudRaw(`/api/fileDelete?${LIBRARY}`, target));
            // from here on it is the only one, so keep it if it cannot be moved
            inUse = true;
            await check(
                await api.apiPostTeddyCloudRaw(
                    `/api/fileMove?${LIBRARY}`,
                    `source=${encodeURIComponent(encoded)}&target=${encodeURIComponent(target)}`,
                ),
            );
            uploaded.pop();
            inUse = false;
        }
    } finally {
        if (!inUse) {
            await removeUploads(api, directory, uploaded);
        }
    }
};

const removeUploads = async (api: Api, directory: string, uploaded: string[]) => {
    try {
        for (const path of uploaded) {
            await api.apiPostTeddyCloudRaw(`/api/fileDelete?${LIBRARY}`, path);
        }
        await api.apiPostTeddyCloudRaw(`/api/dirDelete?${LIBRARY}`, directory);
    } catch (error) {
        console.warn(`Could not remove the uploaded files in ${directory}:`, error);
    }
};
