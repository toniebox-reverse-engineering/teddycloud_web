// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const { apiMock, notify } = vi.hoisted(() => ({
    apiMock: {
        apiGetTeddyCloudApiRaw: vi.fn(),
        apiPostTeddyCloudRaw: vi.fn(),
    },
    notify: vi.fn(),
}));

vi.mock("react-i18next", () => ({
    useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("../../../api", () => ({
    TeddyCloudApi: class {
        apiGetTeddyCloudApiRaw = apiMock.apiGetTeddyCloudApiRaw;
        apiPostTeddyCloudRaw = apiMock.apiPostTeddyCloudRaw;
    },
}));
vi.mock("../../../config/defaultApiConfig", () => ({ defaultAPIConfig: vi.fn(() => ({})) }));
vi.mock("../../../provider/TeddyCloudProvider", () => ({
    useTeddyCloud: () => ({ addNotification: notify, invalidateTonies: vi.fn() }),
}));
vi.mock("../common/modals/SelectImageModal", () => ({ default: () => null }));
vi.mock("../common/modals/SelectAudioModal", () => ({ SelectAudioModal: () => null }));

import { CustomModelEditor } from "./CustomModelEditor";

const entry = (n: number, series: string) => ({
    no: String(n - 1),
    model: `custom-${n}`,
    audio_id: [`10000000${n}`],
    hash: [`${String(n).repeat(40)}`],
    title: `Title ${n}`,
    series,
    episodes: `Episode ${n}`,
    tracks: ["Track 1"],
    release: "0",
    language: "de-de",
    category: "custom",
    pic: "",
});

const json = (body: unknown, ok = true) =>
    ({ ok, status: ok ? 200 : 500, json: async () => body, text: async () => "" }) as any;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const flush = async (ms = 0) => {
    await act(async () => {
        await sleep(ms);
    });
};

const click = async (el: Element | null) => {
    await act(async () => {
        (el as HTMLElement).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
};

describe("reorder tracks with drag and drop", () => {
    let container: HTMLDivElement;
    let root: Root;
    let posts: any[];
    const orig = Element.prototype.getBoundingClientRect;
    beforeEach(async () => {
        Object.defineProperty(window, "matchMedia", {
            writable: true,
            value: (q: string) => ({
                matches: false,
                media: q,
                addEventListener() {},
                removeEventListener() {},
                addListener() {},
                removeListener() {},
                dispatchEvent: () => false,
            }),
        });
        // rows are 40px high, found by their position in the list
        Element.prototype.getBoundingClientRect = function () {
            const rows = Array.from(document.querySelectorAll(".anticon-holder")).map(
                (i) => i.closest("button")!.parentElement,
            );
            const i = rows.findIndex((r) => r === this || r?.contains(this));
            return i < 0 ? orig.call(this) : (new DOMRect(0, i * 40, 100, 40) as any);
        };
        (Element.prototype as any).scrollIntoView = () => {};
        posts = [];
        apiMock.apiGetTeddyCloudApiRaw.mockImplementation(async (path: string) =>
            path.startsWith("/api/toniesCustomJson")
                ? json([{ ...entry(1, "Alpha"), tracks: ["A", "B", "C"] }])
                : json([]),
        );
        apiMock.apiPostTeddyCloudRaw.mockImplementation(async (path: string, body: string) => {
            posts.push(JSON.parse(body));
            return json({});
        });
        container = document.createElement("div");
        document.body.appendChild(container);
        root = createRoot(container);
        await act(async () => {
            root.render(
                <CustomModelEditor open onClose={() => {}} mode="full" initialModel="custom-1" />,
            );
        });
        await flush(20);
        const header = Array.from(document.querySelectorAll(".ant-collapse-header")).find(
            (h) => h.textContent === "tonies.customEditor.sections.tracks",
        )!;
        await click(header);
        await flush(20);
    });
    afterEach(async () => {
        await act(async () => root.unmount());
        container.remove();
        document.body.innerHTML = "";
        Element.prototype.getBoundingClientRect = orig;
    });
    const key = async (code: string) => {
        await act(async () => {
            const el = document.activeElement ?? document.body;
            el.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: code === "Space" ? " " : code,
                    code,
                    bubbles: true,
                    cancelable: true,
                }),
            );
        });
        await flush(30);
    };
    const names = () =>
        Array.from(document.querySelectorAll<HTMLInputElement>('input[id^="tracks_"]')).map(
            (i) => i.value,
        );
    const handle = () => document.querySelector(".anticon-holder")!.closest("button")!;
    it("saves the new order", async () => {
        handle().focus();
        await key("Space");
        await key("ArrowDown");
        await key("Space");
        await flush(300);
        expect(names()).toEqual(["B", "A", "C"]);
        await click(document.querySelector(".ant-modal-footer .ant-btn-primary"));
        await flush(20);
        expect(posts[0].tracks).toEqual(["B", "A", "C"]);
    });
    it("Escape only cancels the drag", async () => {
        const seen = vi.fn();
        window.addEventListener("keydown", seen);
        handle().focus();
        await key("Space");
        await key("ArrowDown");
        seen.mockClear();
        await key("Escape");
        await flush(300);
        window.removeEventListener("keydown", seen);
        expect(seen).not.toHaveBeenCalled();
        expect(names()).toEqual(["A", "B", "C"]);
    });
});
