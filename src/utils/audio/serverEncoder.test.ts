import { beforeEach, describe, expect, it, vi } from "vitest";
import { encodeOnServer } from "./serverEncoder";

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
    const encoding = [
        "fileDelete /dir/a & b.taf",
        "fileEncode source=TMP/1.mp3&source=TMP/2.mp3&source=TMP/3&target=/dir/a & b.taf",
    ];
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
});
