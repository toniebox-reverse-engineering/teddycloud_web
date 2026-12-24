// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, post, addNotification, auth } = vi.hoisted(() => ({
    get: vi.fn(),
    post: vi.fn(),
    addNotification: vi.fn(),
    auth: { enabled: false, loggedIn: false, username: "" },
}));

vi.mock("../../../../api", () => ({
    TeddyCloudApi: class {
        apiGetTeddyCloudSettingRaw = async () => new Response("v1");
        apiGetTeddyCloudApiRaw = get;
        apiPostTeddyCloudRaw = post;
    },
}));
vi.mock("../../../../config/defaultApiConfig", () => ({ defaultAPIConfig: vi.fn() }));
vi.mock("../../../../provider/TeddyCloudProvider", () => ({
    useTeddyCloud: () => ({ addNotification, reloadNotifications: vi.fn() }),
}));
vi.mock("../../../../provider/AuthProvider", () => ({ useAuth: () => auth }));
vi.mock("react-i18next", () => {
    const t = (key: string) => key;
    return { useTranslation: () => ({ t }) };
});

import { guiSettingsPath, useGuiLocalSettings } from "./useGUILocalSettings";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
    true;

const renderHook = async () => {
    const result = {} as { current: ReturnType<typeof useGuiLocalSettings> };
    const Probe = () => {
        result.current = useGuiLocalSettings();
        return null;
    };
    await act(async () => createRoot(document.createElement("div")).render(<Probe />));
    return result;
};

describe("GUI settings on the server", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        Object.assign(auth, { enabled: false, loggedIn: false, username: "" });
    });

    it("saves everything but the data of this browser and loads it again", async () => {
        localStorage.setItem("theme", "dark");
        localStorage.setItem("filter", JSON.stringify({ a: 1 }));
        localStorage.setItem("notifications", "[]");
        localStorage.setItem("web_gitSha", "abc");
        const result = await renderHook();

        await act(() => result.current.saveToServer());
        const [path, body] = post.mock.calls[0];
        expect(path).toBe("/api/jsonStore/gui-settings");
        expect(JSON.parse(body)).toMatchObject({ theme: "dark", filter: { a: 1 } });
        expect(JSON.parse(body)).not.toHaveProperty("notifications");
        expect(JSON.parse(body)).not.toHaveProperty("web_gitSha");

        localStorage.clear();
        get.mockResolvedValue(new Response(body));
        await act(() => result.current.loadFromServer());
        expect(localStorage.getItem("theme")).toBe("dark");
        expect(localStorage.getItem("filter")).toBe(JSON.stringify({ a: 1 }));
    });

    it("tells when nothing was saved yet", async () => {
        get.mockRejectedValue({ response: new Response("", { status: 404 }) });
        const result = await renderHook();
        await act(() => result.current.loadFromServer());
        expect(addNotification.mock.calls[0][2]).toBe("settings.guiSettings.nothingOnServer");
    });

    it("uses an own document for every web user", async () => {
        Object.assign(auth, { enabled: true, loggedIn: true, username: "mia" });
        const result = await renderHook();
        await act(() => result.current.saveToServer());
        expect(post.mock.calls[0][0]).toBe("/api/jsonStore/gui-settings.mia");
        expect(guiSettingsPath("a/ü b")).toBe("/api/jsonStore/gui-settings.a.2f.fc.20b");
        expect(guiSettingsPath("x".repeat(80)).length).toBe("/api/jsonStore/".length + 64);
    });
});
