import { describe, expect, it } from "vitest";
import JSZip from "jszip";

import {
    bootloaderPlan,
    cardConfig,
    cc3200Releases,
    hostOnly,
    macOfCertificate,
    ofwCard,
    packageFiles,
} from "./cc3200Package";
import { CfwImage } from "../../../../../api/cfwApi";

const text = (data: Uint8Array) => new TextDecoder().decode(data);

describe("cc3200Package", () => {
    it("writes the card config, the port only when it is not 443", () => {
        expect(text(cardConfig(" tc.local ", "443"))).toBe("host=tc.local\nca=c2.der\n");
        expect(text(cardConfig("tc.local", "10443"))).toBe(
            "host=tc.local\nport=10443\nca=c2.der\n",
        );
    });

    it("finds the box ID in the common name of the client certificate", () => {
        const cn = [..."b'aabbccddeeff'"].map((c) => c.charCodeAt(0));
        const der = new Uint8Array([0x30, 0x06, 0x03, 0x55, 0x04, 0x03, 0x0c, cn.length, ...cn, 0]);
        expect(macOfCertificate(der)).toBe("aabbccddeeff");
        expect(macOfCertificate(new Uint8Array(20))).toBe("");
    });

    it("lists only CC3200 images with a package, newest first", () => {
        const images = [
            { build: 1, package: true },
            { build: 3, package: true },
            { build: 2, package: false },
            { build: 4, package: true, platform: "esp32" },
        ] as CfwImage[];
        expect(cc3200Releases(images).map((i) => i.build)).toEqual([3, 1]);
    });

    it("takes the files below a prefix out of the package", async () => {
        const zip = new JSZip();
        zip.file("cc3200/card/revvox/boot/ngCfg.json", "{}");
        zip.file("cc3200/flash/sys/mcuimg.bin", new Uint8Array([1, 2]));
        const pkg = await zip.generateAsync({ type: "uint8array" });
        expect(Object.keys(await packageFiles(pkg, "cc3200/card/"))).toEqual([
            "revvox/boot/ngCfg.json",
        ]);
        expect([...(await packageFiles(pkg, "cc3200/flash/"))["sys/mcuimg.bin"]]).toEqual([1, 2]);
    });
});

describe("hostOnly", () => {
    it("keeps the host of a pasted address", () => {
        expect(hostOnly(" https://teddycloud.local/web ")).toBe("teddycloud.local");
        expect(hostOnly("192.168.1.5:443")).toBe("192.168.1.5");
        expect(hostOnly("tc_box")).toBe("tcbox");
    });
});

describe("bootloaderPlan", () => {
    const bytes = (s: string) => new TextEncoder().encode(s);
    const original = bytes("original bootloader");
    const preloader = bytes("preloader /revvox/boot/ngbootloader.bin v2");
    const fragment = bytes("origi");

    it("moves the original first, then writes the preloader", () => {
        expect(bootloaderPlan(original, undefined, false, preloader)).toBe("move");
        expect(bootloaderPlan(preloader, original, false, preloader)).toBe("upToDate");
        expect(
            bootloaderPlan(bytes("/revvox/boot/ngbootloader.bin v1"), original, false, preloader),
        ).toBe("write");
        expect(bootloaderPlan(undefined, original, false, preloader)).toBe("write");
        expect(bootloaderPlan(undefined, undefined, false, preloader)).toBe("noMcuimg");
    });

    it("never moves mcuimg.bin after a run that broke off", () => {
        expect(bootloaderPlan(fragment, original, true, preloader)).toBe("write");
        expect(bootloaderPlan(undefined, original, true, preloader)).toBe("write");
        expect(bootloaderPlan(fragment, undefined, true, preloader)).toBe("noOriginal");
        expect(bootloaderPlan(fragment, preloader, true, preloader)).toBe("noOriginal");
    });

    it("makes the card of a box with its original firmware from the HackieboxNG release", async () => {
        const zip = new JSZip();
        zip.file(
            "sd/revvox/boot/ngCfg.json",
            JSON.stringify({ general: { activeImg: "ofw1", minBatteryLevel: 1 }, ofw2: {} }),
        );
        zip.file("sd/revvox/boot/ngbootloader.bin", "bl");
        zip.file("flash/sys/mcuimg.bin", "pre");
        const release = await zip.generateAsync({ type: "uint8array" });

        const card = await ofwCard(release, "tc.local", "443");
        expect(Object.keys(card).sort()).toEqual([
            "revvox/boot/ngCfg.json",
            "revvox/boot/ngbootloader.bin",
            "revvox/boot/patch/altUrl.custom.305.json",
        ]);
        const cfg = JSON.parse(text(card["revvox/boot/ngCfg.json"]));
        expect(cfg.general).toEqual({ activeImg: "ofw2", minBatteryLevel: 1 });
        expect(cfg.ofw2.patches).toEqual(["altCa.305", "altUrl.custom.305"]);

        const other = await ofwCard(release, "tc.local", "10443");
        expect(other["revvox/boot/patch/altPort.custom.json"]).toBeDefined();
        expect(JSON.parse(text(other["revvox/boot/ngCfg.json"])).ofw2.patches).toEqual([
            "altCa.305",
            "altUrl.custom.305",
            "altPort.custom",
        ]);
    });
});
