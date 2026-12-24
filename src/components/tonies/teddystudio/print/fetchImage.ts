import { TeddyCloudApi } from "../../../../api";
import { defaultAPIConfig } from "../../../../config/defaultApiConfig";

/** The query of the server is limited to 255 characters, so ":" and "/" are not escaped. */
const toniePicturePath = (url: string): string =>
    `/api/toniePicture?url=${encodeURIComponent(url).replace(/%3A/g, ":").replace(/%2F/g, "/")}`;

/**
 * Loads an image to draw it on a canvas. The hosts of the official tonie pictures do not allow
 * scripts to read them (CORS), so TeddyCloud is asked for pictures of other hosts first. It only
 * has those of the tonies JSONs; others may work directly.
 */
export const fetchImage = async (url: string): Promise<Blob> => {
    const { origin, protocol } = new URL(url, window.location.href);
    if (origin !== window.location.origin && /^https?:$/.test(protocol)) {
        try {
            const api = new TeddyCloudApi(defaultAPIConfig());
            return await (await api.apiGetTeddyCloudApiRaw(toniePicturePath(url))).blob();
        } catch {
            // not a picture of the tonies JSONs, or a TeddyCloud without this API
        }
    }
    const response = await fetch(url, { credentials: "same-origin" });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.blob();
};
