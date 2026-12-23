import { beforeEach, describe, expect, it, vi } from "vitest";
import { encodeOnServer, encodeTracks, parseTrackStarts } from "./serverEncoder";

const DIRECTORY = /\/encoder_upload_[\w-]+/g;

describe("encodeOnServer", () => {
    const calls: string[] = [];
    const answers: Record<string, () => Response> = {};

    const request = async (path: string, body?: string | FormData) => {
        const api = path.replace(/\?.*/, "").replace("/api/", "");
        const text = body instanceof FormData ? (body.get("file") as File).name : (body ?? "");
        calls.push(`${api} ${decodeURIComponent(text)}`.replace(DIRECTORY, "TMP"));
        return answers[api]?.() ?? new Response("OK");
    };
    const api = {
        apiPostTeddyCloudRaw: vi.fn(request),
        apiPostTeddyCloudFormDataRaw: vi.fn(request),
    };
    const files = [
        new File(["a"], "Teil 1.mp3"),
        new File(["b"], "Teil 1.mp3"),
        new File(["c"], "x"),
    ];
    const encode = (onUpload = vi.fn(), onEncode = vi.fn()) =>
        encodeOnServer(api, files, "/dir/a & b.taf", onUpload, onEncode);

    const uploads = ["dirCreate TMP", "fileUpload 1.mp3", "fileUpload 2.mp3", "fileUpload 3"];
    const encodeCall = "fileEncode source=TMP/1.mp3&source=TMP/2.mp3&source=TMP/3&target=";
    const encoding = [`${encodeCall}/dir/a & b.taf`];
    const replacement = "TMP/new_a & b.taf";
    const cleanup = [
        "fileDelete TMP/1.mp3",
        "fileDelete TMP/2.mp3",
        "fileDelete TMP/3",
        "dirDelete TMP",
    ];

    beforeEach(() => {
        calls.length = 0;
        Object.keys(answers).forEach((key) => delete answers[key]);
    });

    it("uploads the files, encodes them and removes them again", async () => {
        const onUpload = vi.fn();
        const onEncode = vi.fn();
        await encode(onUpload, onEncode);

        expect(calls).toEqual([...uploads, ...encoding, ...cleanup]);
        expect(onUpload.mock.calls.flat()).toEqual(files);
        expect(onEncode).toHaveBeenCalledOnce();
    });

    it("says which files continue a track, have chapters or start tracks inside", async () => {
        await encodeOnServer(api, files, "/dir/a & b.taf", vi.fn(), vi.fn(), {
            join: [0, 2, 3],
            chapters: [1, 7],
            split: [
                { source: 0, seconds: 330 },
                { source: 2, seconds: 90 },
                { source: 3, seconds: 5 },
                { source: 1, seconds: 0 },
                { source: 1, seconds: 1.5 },
            ],
        });

        expect(calls).toEqual([
            ...uploads,
            `fileEncode source=TMP/1.mp3&source=TMP/2.mp3&source=TMP/3&join=2&chapters=1&split=0:330&split=2:90&target=/dir/a & b.taf`,
            ...cleanup,
        ]);
    });

    it("tells why the encoding failed and removes the files", async () => {
        answers.fileEncode = () => new Response("ffmpeg_convert failed\r\n", { status: 500 });

        await expect(encode()).rejects.toThrow(/^ffmpeg_convert failed$/);
        expect(calls).toEqual([...uploads, ...encoding, ...cleanup]);
    });

    it("does not encode after a failed upload", async () => {
        answers.fileUpload = () => new Response("", { status: 500 });

        await expect(encode()).rejects.toThrow("HTTP 500");
        expect(calls).toEqual([...uploads.slice(0, 2), cleanup[0], cleanup[3]]);
    });

    it.each([
        ["a lost connection", () => Promise.reject(new Error("Load failed"))],
        ["a proxy timeout", () => new Response("", { status: 504 })],
    ])("keeps the files after %s, the server still reads them", async (_, answer) => {
        answers.fileEncode = answer as () => Response;

        await expect(encode()).rejects.toThrow();
        expect(calls).toEqual([...uploads, ...encoding]);
    });

    describe("with a TAF that exists", () => {
        const exists = "File /library/dir/a & b.taf already exists!\r\n";
        const encodingBeside = [...encoding, `${encodeCall}${replacement}`];
        // the first call finds the old TAF, the second one encodes beside it
        const answerEncode = (second: () => Response | Promise<Response>) => {
            let count = 0;
            answers.fileEncode = (() =>
                count++ === 0 ? new Response(exists, { status: 500 }) : second()) as () => Response;
        };

        it("replaces it when the new one is complete", async () => {
            answerEncode(() => new Response("OK"));
            await encode();

            expect(calls).toEqual([
                ...uploads,
                ...encodingBeside,
                "fileDelete /dir/a & b.taf",
                `fileMove source=${replacement}&target=/dir/a & b.taf`,
                ...cleanup,
            ]);
        });

        it("keeps it when the encoding fails", async () => {
            answerEncode(() => new Response("ffmpeg_convert failed", { status: 500 }));

            await expect(encode()).rejects.toThrow("ffmpeg_convert failed");
            expect(calls).toEqual([
                ...uploads,
                ...encodingBeside,
                ...cleanup.slice(0, 3),
                `fileDelete ${replacement}`,
                cleanup[3],
            ]);
        });

        it("keeps it when the connection is lost", async () => {
            answerEncode(() => Promise.reject(new Error("Load failed")));

            await expect(encode()).rejects.toThrow("Load failed");
            expect(calls).toEqual([...uploads, ...encodingBeside]);
        });

        it("keeps the new one when it cannot be moved", async () => {
            answerEncode(() => new Response("OK"));
            answers.fileMove = () => new Response("Error moving file", { status: 500 });

            await expect(encode()).rejects.toThrow("Error moving file");
            expect(calls.filter((call) => call.startsWith("fileDelete"))).toEqual([
                "fileDelete /dir/a & b.taf",
            ]);
        });
    });
});

describe("encodeTracks", () => {
    const source = (uid: string, name = `${uid}.mp3`) => ({ uid, name });

    it("counts in the order of the list, whatever the order of the choices", () => {
        const sources = [source("c"), source("a"), source("d"), source("b")];
        expect(encodeTracks(sources, { joined: ["b", "a"], chapters: ["d", "c"] })).toEqual({
            join: [1, 3],
            chapters: [0, 2],
            split: [],
        });
    });

    it("follows a file that moved, and forgets one that is gone", () => {
        const before = [source("a"), source("b"), source("c")];
        expect(encodeTracks(before, { joined: ["c"], chapters: ["b"] })).toEqual({
            join: [2],
            chapters: [1],
            split: [],
        });

        const moved = [source("c"), source("a"), source("b")];
        expect(encodeTracks(moved, { joined: ["c"], chapters: ["b"] })).toEqual({
            join: [],
            chapters: [2],
            split: [],
        });

        const removed = [source("a"), source("c")];
        expect(encodeTracks(removed, { joined: ["c"], chapters: ["b"] })).toEqual({
            join: [1],
            chapters: [],
            split: [],
        });
    });

    it("does not join the first file", () => {
        expect(
            encodeTracks([source("a"), source("b")], { joined: ["a", "b"], chapters: [] }),
        ).toEqual({
            join: [1],
            chapters: [],
            split: [],
        });
    });

    it("does not ask for the chapters of a TAF", () => {
        const sources = [source("a", "old.TAF"), source("b", "book.m4b")];
        expect(encodeTracks(sources, { joined: [], chapters: ["a", "b"] })).toEqual({
            join: [],
            chapters: [1],
            split: [],
        });
    });
});

describe("parseTrackStarts", () => {
    it("reads minutes and hours", () => {
        expect(parseTrackStarts("5:30")).toEqual([330]);
        expect(parseTrackStarts("1:02:15")).toEqual([3735]);
        expect(parseTrackStarts("90:00")).toEqual([5400]);
        expect(parseTrackStarts("0:07")).toEqual([7]);
    });

    it("takes commas, semicolons and spaces, in any order, each time once", () => {
        expect(parseTrackStarts(" 12:00, 5:30;1:30  5:30 ,")).toEqual([90, 330, 720]);
    });

    it("has nothing for no text and for the start of the file", () => {
        expect(parseTrackStarts("")).toEqual([]);
        expect(parseTrackStarts(" , ")).toEqual([]);
        expect(parseTrackStarts("0:00, 0:00:00")).toEqual([]);
    });

    it("does not guess", () => {
        // a number alone could be seconds or minutes
        const unreadable = ["90", "5", "5:3o", "5.5", "5:30.5", "-5:00", "1:60", "1:5", "1:2:3:4"];
        for (const text of [...unreadable, "5:", ":30", "5:300", "1e3:00", "５:30"]) {
            expect(parseTrackStarts(text), text).toBeUndefined();
        }
        expect(parseTrackStarts("5:30, x")).toBeUndefined();
    });

    it("stays within what the server reads", () => {
        expect(parseTrackStarts("277777:46:39")).toEqual([999999999]);
        expect(parseTrackStarts("277777:46:40")).toBeUndefined();
        expect(parseTrackStarts("1234567:00")).toBeUndefined();
    });
});

describe("encodeTracks with track starts", () => {
    it("puts them at the place of their file in the list", () => {
        const sources = [
            { uid: "b", name: "b.mp3" },
            { uid: "a", name: "a.taf" },
        ];
        const splits = { a: "1:00, 0:30", b: "", gone: "5:00", c: "oops" };

        expect(encodeTracks(sources, { joined: [], chapters: [], splits }).split).toEqual([
            { source: 1, seconds: 30 },
            { source: 1, seconds: 60 },
        ]);
    });

    it("leaves out what cannot be read", () => {
        const sources = [{ uid: "a", name: "a.mp3" }];

        expect(
            encodeTracks(sources, { joined: [], chapters: [], splits: { a: "1:00, x" } }).split,
        ).toEqual([]);
    });
});
