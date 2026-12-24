/* tslint:disable */
/* eslint-disable */
/**
 * TeddyCloud API
 *
 */

import * as runtime from "../runtime";
import type { Errors, OptionsList, StatsList } from "../models";
import {
    ErrorsFromJSON,
    ErrorsToJSON,
    OptionsListFromJSON,
    OptionsListToJSON,
    StatsListFromJSON,
    StatsListToJSON,
} from "../models";

import { TagTonieCard, TagTonieCardsList, TonieCardProps } from "../../types/tonieTypes";
import { TonieboxCardsList, TonieboxCardProps } from "../../types/tonieboxTypes";

export interface ApiSetCloudCacheContentPostRequest {
    body: boolean;
}

export interface ApiUploadCertPostRequest {
    filename?: Array<Blob>;
}

/**
 * The path with the overlay (the box) as a query parameter: after a "?" when the path has no query yet,
 * after a "&" when it has one. A path that names an overlay itself is left as it is.
 */
export function withOverlay(path: string, overlay?: String): string {
    if (!overlay || /[?&]overlay=/.test(path)) {
        return path;
    }
    return `${path}${path.includes("?") ? "&" : "?"}overlay=${overlay}`;
}

/**
 *
 */
export class TeddyCloudApi extends runtime.BaseAPI {
    /**
     * get all tonieboxes RAW
     */
    async apiGetTonieboxesIndexRaw(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<TonieboxCardsList>> {
        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/getBoxes`,
            undefined,
            initOverrides,
        );
        return new runtime.JSONApiResponse<TonieboxCardsList>(response);
    }

    /**
     * get all tonieboxes
     */
    async apiGetTonieboxesIndex(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<TonieboxCardProps[]> {
        const response = await this.apiGetTonieboxesIndexRaw(initOverrides);
        return (await response.value()).boxes;
    }

    /**
     * get all tags RAW
     */
    async apiGetTagIndexRaw(
        overlay?: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<TagTonieCardsList>> {
        const queryParameters: any = {};
        const headerParameters: runtime.HTTPHeaders = {};

        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/getTagIndex`,
            overlay,
            initOverrides,
        );
        return new runtime.JSONApiResponse<TagTonieCardsList>(response);
    }

    /**
     * get all tags
     */
    async apiGetTagIndex(
        overlay?: string,
        fetchSourceInfo?: boolean,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<TonieCardProps[]> {
        const response = await this.apiGetTagIndexRaw(overlay, initOverrides);
        const tags = (await response.value()).tags;

        return tags;
    }

    /**
     * get tag info RAW
     */
    async apiGetTagInfoRaw(
        ruid: string,
        overlay?: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        validate?: boolean,
    ): Promise<runtime.ApiResponse<TagTonieCard>> {
        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/getTagInfo?ruid=${ruid}${validate ? "&validate=true" : ""}`,
            overlay,
            initOverrides,
        );
        return new runtime.JSONApiResponse<TagTonieCard>(response);
    }

    /**
     * get tag info, validate=true checks the SHA1 hash and length of the whole TAF
     */
    async apiGetTagInfo(
        ruid: string,
        overlay?: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        validate?: boolean,
    ): Promise<TonieCardProps> {
        const response = await this.apiGetTagInfoRaw(ruid, overlay, initOverrides, validate);
        const tag = (await response.value()).tagInfo;

        return tag;
    }

    /**
     * get Tags of all Tonieboxes / Overlays
     *
     * @param fetchSourceInfo
     * @param initOverrides
     * @returns
     */
    async apiGetTagIndexMergedAllOverlays(
        fetchSourceInfo?: boolean,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<TonieCardProps[]> {
        const tonieboxData = await this.apiGetTonieboxesIndex();

        // Fetch tag index for each toniebox and merge the results into one array
        const mergedTonieCards: TonieCardProps[][] = await Promise.all([
            ...tonieboxData.map(async (toniebox) => {
                const tonieCards = await this.apiGetTagIndex(
                    toniebox.ID,
                    fetchSourceInfo,
                    initOverrides,
                );
                return tonieCards;
            }),
            this.apiGetTagIndex("", fetchSourceInfo, initOverrides),
        ]);

        const flattenedTonieCards = mergedTonieCards.flat();

        // Filter out duplicates based on the ruid AND source property (assume some tags have different content in each overlay)
        const uniqueTonieCards = flattenedTonieCards.filter(
            (tag, index, self) =>
                index === self.findIndex((t) => t.ruid === tag.ruid && t.source === tag.source),
        );

        return uniqueTonieCards;
    }

    /**
     * get all options RAW
     */
    async apiGetIndexGetRaw(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<OptionsList>> {
        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/settings/getIndex`,
            overlay,
            initOverrides,
        );
        return new runtime.JSONApiResponse(response, (jsonValue) => OptionsListFromJSON(jsonValue));
    }

    /**
     * get all options
     */
    async apiGetIndexGet(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<OptionsList> {
        const response = await this.apiGetIndexGetRaw(overlay, initOverrides);
        return await response.value();
    }

    /**
     * Cache cloud content on local server RAW
     */
    async apiSetCloudCacheContentPostRaw(
        requestParameters: ApiSetCloudCacheContentPostRequest,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<void>> {
        if (requestParameters.body === null || requestParameters.body === undefined) {
            throw new runtime.RequiredError(
                "body",
                "Required parameter requestParameters.body was null or undefined when calling apiSetCloudCacheContentPost.",
            );
        }
        const queryParameters: any = {};

        const response = await this.apiPostTeddyCloudSetting(
            "cloud.cacheContent",
            requestParameters.body as any,
            undefined,
            undefined,
            initOverrides,
        );

        return new runtime.VoidApiResponse(response);
    }

    /**
     * Cache cloud content on local server
     */
    async apiSetCloudCacheContentPost(
        requestParameters: ApiSetCloudCacheContentPostRequest,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<void> {
        await this.apiSetCloudCacheContentPostRaw(requestParameters, initOverrides);
    }

    /**
     * Load all available stats RAW
     */
    async apiStatsGetRaw(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<StatsList>> {
        const response = await this.apiGetTeddyCloudApiRaw(`/api/stats`, undefined, initOverrides);
        return new runtime.JSONApiResponse(response, (jsonValue) => StatsListFromJSON(jsonValue));
    }

    /**
     * Load all available stats.
     */
    async apiStatsGet(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<StatsList> {
        const response = await this.apiStatsGetRaw(initOverrides);
        return await response.value();
    }

    /**
     * tell server to write to config file RAW
     */
    async apiTriggerWriteConfigGetRaw(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<string>> {
        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/triggerWriteConfig`,
            undefined,
            initOverrides,
        );
        if (this.isJsonMime(response.headers.get("content-type"))) {
            return new runtime.JSONApiResponse<string>(response);
        } else {
            return new runtime.TextApiResponse(response) as any;
        }
    }

    /**
     * tell server to write to config file
     */
    async apiTriggerWriteConfigGet(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiTriggerWriteConfigGetRaw(initOverrides);
        return await response.value();
    }

    /**
     * upload certificates RAW
     */
    async apiUploadCertPostRaw(
        requestParameters: ApiUploadCertPostRequest,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<runtime.ApiResponse<string>> {
        const queryParameters: any = {};
        const headerParameters: runtime.HTTPHeaders = {};

        const consumes: runtime.Consume[] = [{ contentType: "multipart/form-data" }];
        // @ts-ignore: canConsumeForm may be unused
        const canConsumeForm = runtime.canConsumeForm(consumes);

        let formParams: { append(param: string, value: any): any };
        let useForm = false;

        let path = `/api/uploadCert`;
        if (overlay !== "" && overlay !== undefined) {
            path = path + "?overlay=" + overlay;
        }

        // use FormData to transmit files using content-type "multipart/form-data"
        useForm = canConsumeForm;
        if (useForm) {
            formParams = new FormData();
        } else {
            formParams = new URLSearchParams();
        }

        if (requestParameters.filename) {
            requestParameters.filename.forEach((element) => {
                formParams.append("filename", element as any);
            });
        }

        const response = await this.request(
            {
                path: path,
                method: "POST",
                headers: headerParameters,
                query: queryParameters,
                body: formParams,
            },
            initOverrides,
        );

        if (this.isJsonMime(response.headers.get("content-type"))) {
            return new runtime.JSONApiResponse<string>(response);
        } else {
            return new runtime.TextApiResponse(response) as any;
        }
    }

    /**
     * upload certificates
     */
    async apiUploadCertPost(
        requestParameters: ApiUploadCertPostRequest = {},
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiUploadCertPostRaw(requestParameters, overlay, initOverrides);
        return await response.value();
    }

    /**
     * get tonieBoxLastOnline
     */
    async apiGetLastOnline(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.last_connection",
            overlay,
            initOverrides,
        );
        const timestamp = await response.text();
        const date = timestamp && timestamp !== "0" ? new Date(parseInt(timestamp, 10) * 1000) : "";
        return date.toLocaleString();
    }

    /**
     * get tonieBoxStatus
     */
    async apiGetTonieboxStatus(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<boolean> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.online",
            overlay,
            initOverrides,
        );
        return (await response.text()) === "true" ? true : false;
    }

    /**
     * get tonieBoxVersion
     * falls back to boxIC if boxVersion is unset
     */
    async apiGetTonieboxVersion(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        try {
            const response = await this.apiGetTeddyCloudSettingRaw(
                "boxVersion",
                overlay,
                initOverrides,
            );
            const boxVersion = (await response.text()).trim();
            if (boxVersion !== "" && boxVersion !== "0") {
                return boxVersion;
            }
        } catch (error) {
            // the runtime wraps an aborted fetch in a FetchError
            if (
                error instanceof Error &&
                (error.name === "AbortError" ||
                    (error instanceof runtime.FetchError && error.cause.name === "AbortError"))
            ) {
                throw error;
            }
            // older server without the boxVersion setting
        }
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.toniebox_firmware.boxIC",
            overlay,
            initOverrides,
        );
        return await response.text();
    }

    /**
     * get last played tonie ruid of toniebox
     */
    async apiGetTonieboxLastRUID(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.last_ruid",
            overlay,
            initOverrides,
        );
        return await response.text();
    }

    /**
     * get last played tonie time
     */
    async apiGetTonieboxLastRUIDTime(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.last_ruid_time",
            overlay,
            initOverrides,
        );
        const timestamp = await response.text();
        const date = timestamp ? new Date(parseInt(timestamp, 10) * 1000) : "";
        return date.toLocaleString();
    }

    /**
     * get last IP of toniebox
     */
    async apiGetTonieboxLastIp(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.ip",
            overlay,
            initOverrides,
        );
        return await response.text();
    }

    /**
     * get toniebox content dir
     */
    async apiGetTonieboxContentDir(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<string> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "core.contentdir",
            overlay,
            initOverrides,
        );
        return await response.text();
    }

    /**
     * get toniebox API access
     */
    async apiGetTonieboxApiAccess(
        overlay: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<boolean> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "toniebox.api_access",
            overlay,
            initOverrides,
        );
        return (await response.text()) === "true" ? true : false;
    }

    /**
     * get security mit alert
     */
    async apiGetSecurityMITAlert(
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<boolean> {
        const response = await this.apiGetTeddyCloudSettingRaw(
            "internal.security_mit.incident",
            undefined,
            initOverrides,
        );
        return (await response.text()) === "true" ? true : false;
    }

    /**
     * @description Fetch a setting from TeddyCloud
     *
     * @param settingKey key to fetch
     * @param overlay overlay (optional)
     * @param initOverrides initOverrides (optional)
     * @returns
     */
    async apiGetTeddyCloudSettingRaw(
        settingKey: string,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<Response> {
        const response = await this.apiGetTeddyCloudApiRaw(
            `/api/settings/get/${settingKey}`,
            overlay,
            initOverrides,
        );
        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        return response;
    }

    /**
     * @description Post a setting to TeddyCloud
     *
     * @param settingKey
     * @param value
     * @param overlay
     * @param reset
     * @param initOverrides
     * @param headerParameters
     * @returns
     */
    async apiPostTeddyCloudSetting(
        settingKey: string,
        value?: string | boolean | number | null | undefined,
        overlay?: String,
        reset?: boolean,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        headerParameters: runtime.HTTPHeaders = {},
    ): Promise<Response> {
        if (!headerParameters["Content-Type"]) {
            headerParameters["Content-Type"] = "text/plain";
        }

        const response = await this.apiPostTeddyCloudRaw(
            `/api/settings/${reset && reset === true ? "reset" : "set"}/${settingKey}`,
            value?.toString() || "",
            overlay,
            initOverrides,
            headerParameters,
        );

        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        return response;
    }

    /**
     * @description Fetch the given API Endpoint from TeddyCloud
     *
     * @param apiPath endpoint path of API
     * @param overlay overlay (optional)
     * @param initOverrides initOverrides (optional)
     * @returns raw response
     */
    async apiGetTeddyCloudApiRaw(
        apiPath: string,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<Response> {
        const queryParameters: any = {};
        const headerParameters: runtime.HTTPHeaders = {};

        const response = await this.request(
            {
                path: withOverlay(apiPath, overlay),
                method: "GET",
                headers: headerParameters,
                query: queryParameters,
            },
            initOverrides,
        );

        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        return response;
    }

    /**
     * @description Post properties to tonie content json
     *
     * @param ruid ruid of tonie/tag
     * @param body body of api call, like live=false (optional)
     * @param overlay overlay (optional)
     * @param initOverrides  initOverides (optional)
     * @param headerParameters headerParameters (optional)
     * @returns
     */
    async apiPostTeddyCloudContentJson(
        ruid: string,
        body?: string,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        headerParameters: runtime.HTTPHeaders = {},
    ): Promise<Response> {
        const response = await this.apiPostTeddyCloudRaw(
            `/content/json/set/${ruid}`,
            body,
            overlay,
            initOverrides,
            headerParameters,
        );
        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        return response;
    }

    async apiPostTeddyCloudJsonRaw(
        path: string,
        body: unknown,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<Response> {
        return this.apiPostTeddyCloudRaw(path, JSON.stringify(body), undefined, initOverrides, {
            "Content-Type": "application/json",
        });
    }

    /**
     * @description Set/unset the "listened" flag for an arbitrary library (or other special-root) file
     *
     * @param path path of the file, relative to the special root (optional)
     * @param special special root the path is relative to, e.g. "library" (optional)
     * @param listened target value of the "listened" flag
     * @param overlay overlay (optional)
     * @param initOverrides initOverrides (optional)
     * @returns
     */
    async apiPostFileSetListened(
        path: string,
        special: string,
        listened: boolean,
        overlay?: string,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
    ): Promise<Response> {
        const response = await this.apiPostTeddyCloudRaw(
            `/api/fileSetListened?path=${encodeURIComponent(path)}&special=${encodeURIComponent(special)}${overlay ? "&overlay=" + encodeURIComponent(overlay) : ""}`,
            "listened=" + listened,
            undefined,
            initOverrides,
        );
        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
        return response;
    }

    /**
     * @description Post simple data to endpoint path of TeddyCloud api
     *
     * @param apiPath endpoint path of API
     * @param body body of api call, like live=false (optional)
     * @param overlay overlay (optional)
     * @param initOverrides  initOverides (optional)
     * @param headerParameters headerParameters (optional)
     * @returns
     */
    async apiPostTeddyCloudRaw(
        path: string,
        body?: string,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        headerParameters: runtime.HTTPHeaders = {},
    ): Promise<Response> {
        if (!headerParameters["Content-Type"]) {
            headerParameters["Content-Type"] = "text/plain";
        }
        // we need to transform the string to a blob, if not, request quotes the body value through using stringify
        const stringToBlob = (str: string) => {
            const blob = new Blob([str], { type: "text/plain" });
            return blob;
        };

        try {
            const response = await this.request(
                {
                    path: withOverlay(path, overlay),
                    method: "POST",
                    headers: headerParameters,
                    body: stringToBlob(body?.toString() || ""),
                },
                initOverrides,
            );

            if (!response.ok) {
                throw new Error(`Error: ${response.status} ${response.statusText}`);
            }
            return response;
        } catch (err: any) {
            if (err?.response) {
                return err.response;
            }
            const causeMsg = err?.cause?.message ?? err?.message;
            throw new Error(causeMsg || "Network error, please try again");
        }
    }

    /**
     * @description Post form data (including files) to endpoint path of TeddyCloud api
     *
     * @param path
     * @param body
     * @param overlay
     * @param initOverrides
     * @param headerParameters
     * @returns
     */
    async apiPostTeddyCloudFormDataRaw(
        path: string,
        formData: FormData,
        overlay?: String,
        initOverrides?: RequestInit | runtime.InitOverrideFunction,
        headerParameters: runtime.HTTPHeaders = {},
    ): Promise<Response> {
        const requestPath = withOverlay(path, overlay);

        try {
            const response = await this.request(
                {
                    path: requestPath,
                    method: "POST",
                    headers: headerParameters,
                    body: formData,
                },
                initOverrides,
            );

            if (!response.ok) {
                throw new Error(`Error: ${response.status} ${response.statusText}`);
            }
            return response;
        } catch (err: any) {
            if (err?.response) {
                return err.response;
            }
            const causeMsg = err?.cause?.message ?? err?.message;
            throw new Error(causeMsg || "Network error, please try again");
        }
    }
}
