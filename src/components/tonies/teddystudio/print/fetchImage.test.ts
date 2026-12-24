// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchImage } from "./fetchImage";

const CDN = "https://cdn.example.com/a/01-0002.png?w=1&h=2";
const API = "/api/toniePicture?url=https://cdn.example.com/a/01-0002.png%3Fw%3D1%26h%3D2";

describe("fetchImage", () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>();
    const urls = () => fetchMock.mock.calls.map(([url]) => url);

    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
        vi.stubEnv("VITE_APP_TEDDYCLOUD_API_URL", "");
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it("gets pictures of other hosts from TeddyCloud", async () => {
        fetchMock.mockImplementation(async () => new Response("image"));

        expect(await (await fetchImage(CDN)).text()).toBe("image");
        expect(urls()).toEqual([API]);
    });

    it("falls back to the original URL", async () => {
        fetchMock.mockResolvedValueOnce(new Response("", { status: 404 }));
        fetchMock.mockResolvedValueOnce(new Response("image"));

        expect(await (await fetchImage(CDN)).text()).toBe("image");
        expect(urls()).toEqual([API, CDN]);
    });

    it("loads own pictures directly", async () => {
        fetchMock.mockImplementation(async () => new Response("image"));

        await fetchImage("/custom_img/own.png");
        await fetchImage(`${window.location.origin}/cache/A.png`);
        expect(urls()).toEqual(["/custom_img/own.png", `${window.location.origin}/cache/A.png`]);
    });

    it("reports an image that cannot be loaded", async () => {
        fetchMock.mockImplementation(async () => new Response("", { status: 404 }));

        await expect(fetchImage(CDN)).rejects.toThrow("HTTP 404");
    });
});
