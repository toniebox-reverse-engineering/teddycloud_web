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
    let container: HTMLDivElement;
    let root: Root;

    const render = async (
        file: MyUploadFile,
        tracks?: { joined: boolean; chapters: boolean },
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
                    tracks={tracks && { ...tracks, onToggleJoin, onToggleChapters }}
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

        expect(buttons()).toEqual([CHAPTERS, REMOVE]);
    });

    it("does not offer the chapters of a TAF", async () => {
        await render(files[2], { joined: false, chapters: true });

        expect(buttons()).toEqual([JOIN, REMOVE]);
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

        expect([JOIN, CHAPTERS, REMOVE].map((title) => button(title)?.disabled)).toEqual([
            true,
            true,
            true,
        ]);
    });
});
