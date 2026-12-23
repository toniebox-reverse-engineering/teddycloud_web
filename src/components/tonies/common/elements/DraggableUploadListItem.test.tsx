// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("react-i18next", () => ({
    useTranslation: () => ({ t: (key: string) => key }),
}));

import { DraggableUploadListItem } from "./DraggableUploadListItem";
import { MyUploadFile } from "../../../../utils/audio/audioEncoder";

const JOIN = "tonies.encoder.joinWithPrevious";
const CHAPTERS = "tonies.encoder.chaptersAsTracks";
const SPLIT = "tonies.encoder.splitInside";
const REMOVE = "tonies.encoder.removeFile";

describe("DraggableUploadListItem", () => {
    const files: MyUploadFile[] = [
        { uid: "a", name: "one.mp3" },
        { uid: "b", name: "two.mp3" },
        { uid: "c", name: "old.TAF" },
    ];
    const onToggleJoin = vi.fn();
    const onToggleChapters = vi.fn();
    const onRemove = vi.fn();
    const onToggleSplit = vi.fn();
    const onChangeSplit = vi.fn();
    let container: HTMLDivElement;
    let root: Root;

    const render = async (
        file: MyUploadFile,
        tracks?: { joined: boolean; chapters: boolean; split?: string },
        disabled = false,
    ) => {
        await act(async () => {
            root.render(
                <DraggableUploadListItem
                    originNode={<div />}
                    fileList={files}
                    file={file}
                    onRemove={onRemove}
                    disabled={disabled}
                    tracks={
                        tracks && {
                            ...tracks,
                            onToggleJoin,
                            onToggleChapters,
                            onToggleSplit,
                            onChangeSplit,
                        }
                    }
                />,
            );
        });
    };
    const button = (title: string) =>
        container.querySelector<HTMLButtonElement>(`button[title="${title}"]`);
    const buttons = () => [...container.querySelectorAll("button")].map((element) => element.title);

    beforeEach(() => {
        vi.clearAllMocks();
        container = document.createElement("div");
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(async () => {
        await act(async () => root.unmount());
        container.remove();
    });

    it("only removes a file where the encoder cannot be told about tracks", async () => {
        await render(files[1]);

        expect(buttons()).toEqual([REMOVE]);
    });

    it("has nothing to join the first file with", async () => {
        await render(files[0], { joined: true, chapters: false });

        expect(buttons()).toEqual([CHAPTERS, SPLIT, REMOVE]);
    });

    it("does not offer the chapters of a TAF", async () => {
        await render(files[2], { joined: false, chapters: true });

        expect(buttons()).toEqual([JOIN, SPLIT, REMOVE]);
    });

    it("shows the choice", async () => {
        await render(files[1], { joined: true, chapters: false });

        expect(button(JOIN)?.getAttribute("aria-pressed")).toBe("true");
        expect(button(CHAPTERS)?.getAttribute("aria-pressed")).toBe("false");

        await render(files[1], { joined: false, chapters: true });

        expect(button(JOIN)?.getAttribute("aria-pressed")).toBe("false");
        expect(button(CHAPTERS)?.getAttribute("aria-pressed")).toBe("true");
    });

    it("passes on what was pressed", async () => {
        await render(files[1], { joined: false, chapters: false });

        await act(async () => button(JOIN)?.click());
        expect(onToggleJoin).toHaveBeenCalledWith(files[1]);
        expect(onToggleChapters).not.toHaveBeenCalled();

        await act(async () => button(CHAPTERS)?.click());
        expect(onToggleChapters).toHaveBeenCalledWith(files[1]);
        expect(onToggleJoin).toHaveBeenCalledTimes(1);

        await act(async () => button(REMOVE)?.click());
        expect(onRemove).toHaveBeenCalledWith(files[1]);
    });

    it("leaves the list alone while it is encoded", async () => {
        await render(files[1], { joined: false, chapters: false }, true);

        expect([JOIN, CHAPTERS, SPLIT, REMOVE].map((title) => button(title)?.disabled)).toEqual([
            true,
            true,
            true,
            true,
        ]);
    });

    it("has a field for the track starts only while it is asked for", async () => {
        const field = () => container.querySelector<HTMLInputElement>("input");

        await render(files[1], { joined: false, chapters: false });
        expect(field()).toBeNull();
        expect(button(SPLIT)?.getAttribute("aria-pressed")).toBe("false");

        await act(async () => button(SPLIT)?.click());
        expect(onToggleSplit).toHaveBeenCalledWith(files[1]);

        await render(files[1], { joined: false, chapters: false, split: "5:30" });
        expect(field()?.value).toBe("5:30");
        expect(button(SPLIT)?.getAttribute("aria-pressed")).toBe("true");
        expect(field()?.closest(".ant-input-status-error")).toBeNull();
    });

    it("says so when it cannot read the track starts", async () => {
        await render(files[1], { joined: false, chapters: false, split: "5:3o" });

        const field = container.querySelector<HTMLInputElement>("input");
        expect(field?.closest(".ant-input-status-error")).not.toBeNull();
        expect(field?.getAttribute("aria-invalid")).toBe("true");
        const said = document.getElementById(field?.getAttribute("aria-describedby") ?? "");
        expect(said?.textContent).toBe("tonies.encoder.splitInvalid");

        await render(files[1], { joined: false, chapters: false, split: "5:30" });

        expect(container.textContent).not.toContain("tonies.encoder.splitInvalid");
        expect(field?.getAttribute("aria-invalid")).toBe("false");
    });

    it("keeps the field out of what the file is dragged by", async () => {
        await render(files[1], { joined: false, chapters: false, split: "" });

        const field = container.querySelector<HTMLInputElement>("input");
        // a field inside a button is hidden from a screen reader, and typing in it would drag
        expect(field?.closest('[role="button"]')).toBeNull();
        expect(button(SPLIT)?.closest('[role="button"]')).not.toBeNull();
    });

    it("gives the field the focus when its button opens it, not otherwise", async () => {
        await render(files[1], { joined: false, chapters: false, split: "" });
        expect(document.activeElement).not.toBe(container.querySelector("input"));

        await render(files[1], { joined: false, chapters: false });
        await act(async () => button(SPLIT)?.click());
        await render(files[1], { joined: false, chapters: false, split: "" });
        expect(document.activeElement).toBe(container.querySelector("input"));
    });

    it("passes on what is typed", async () => {
        await render(files[1], { joined: false, chapters: false, split: "" });

        const field = container.querySelector<HTMLInputElement>("input")!;
        const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        await act(async () => {
            setValue.call(field, "90");
            field.dispatchEvent(new Event("input", { bubbles: true }));
        });

        expect(onChangeSplit).toHaveBeenCalledWith(files[1], "90");
    });
});
