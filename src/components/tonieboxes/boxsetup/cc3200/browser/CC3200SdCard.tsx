import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { TFunction } from "i18next";
import { Alert, Button, Form, Input, Select, Typography } from "antd";
import { DownloadOutlined } from "@ant-design/icons";

import { cfwApi, CfwImage } from "../../../../../api/cfwApi";
import { isValidAltPort } from "../hooks/altPortPatch";
import {
    ALT_URL_MAX,
    cardConfig,
    cc3200Releases,
    hostOnly,
    ofwCard,
    packageFiles,
    saveZip,
} from "./cc3200Package";
import { Cc3200Error } from "./protocol";
import { StatusLine, StepResult } from "./StatusLine";

const { Paragraph } = Typography;

/** the CC3200 release packages of the library; loading until the list is there */
export function useCc3200Releases() {
    const [releases, setReleases] = useState<CfwImage[] | null>(null);
    useEffect(() => {
        cfwApi
            .firmware()
            .then((r) => setReleases(cc3200Releases(r.images)))
            .catch(() => setReleases([]));
    }, []);
    return releases;
}

/** the release packages to choose from, by version and channel */
export const releaseOptions = (releases: CfwImage[] | null, t: TFunction) =>
    (releases ?? []).map((r) => ({
        value: r.build,
        label: `${r.version || r.build} (${t(`cfw.channel.${r.channel}`, r.channel)})`,
    }));

/**
 * The content of the SD card of a CC3200 box: SD bootloader, firmware, setup page and the server
 * settings, from a release package. On its own for a box that runs HackieboxNG already, or as the
 * last step of the setup in the browser (build given). With ofw, the card of a box that keeps its
 * original firmware, from the HackieboxNG release.
 */
export function CC3200SdCard({
    build,
    mac = "",
    ofw = false,
    onSaved,
}: {
    build?: number;
    mac?: string;
    ofw?: boolean;
    onSaved?: () => Promise<void>;
}) {
    const { t } = useTranslation();
    const releases = useCc3200Releases();
    const [chosen, setChosen] = useState<number | undefined>();
    const release = releases?.find((r) => r.build === (build ?? chosen)) ?? releases?.[0];
    const [host, setHost] = useState(window.location.hostname);
    const [seenHost, setSeenHost] = useState("");
    const [port, setPort] = useState("443");
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<StepResult>(null);

    useEffect(() => {
        // the address the other boxes use: the web address may be a reverse proxy the box cannot use
        cfwApi
            .boxHost()
            .then((r) => {
                const seen = r.host.replace(/:\d+$/, "");
                setSeenHost(seen);
                if (seen) setHost(hostOnly(seen));
                if (r.apiPort) setPort(String(r.apiPort));
            })
            .catch(() => {});
    }, []);

    const portInvalid = port !== "" && !isValidAltPort(Number(port));
    const hostTooLong = ofw && host.length > ALT_URL_MAX;

    const download = async () => {
        setBusy(true);
        setResult(null);
        try {
            let files: Record<string, Uint8Array>;
            if (ofw) {
                files = await ofwCard(await cfwApi.cc3200Bootloader(), host, port);
            } else {
                files = await packageFiles(await cfwApi.package(release!.build), "cc3200/card/");
                files["cfw/config.txt"] = cardConfig(host, port);
            }
            await saveZip(files, `toniebox-${mac || "cc3200"}-sdcard.zip`);
            await onSaved?.();
            setResult({ ok: true, text: t("tonieboxes.cc3200BoxFlashing.browser.cardSaved") });
        } catch (e) {
            setResult({
                ok: false,
                text:
                    e instanceof Cc3200Error
                        ? t(`tonieboxes.cc3200BoxFlashing.browser.errors.${e.key}`, e.values)
                        : (e as Error).message,
            });
        } finally {
            setBusy(false);
        }
    };

    if (!ofw && releases && releases.length === 0)
        return (
            <Alert
                type="warning"
                showIcon
                title={t("tonieboxes.cc3200BoxFlashing.browser.releaseNone")}
            />
        );
    return (
        <>
            <Paragraph>
                {t(`tonieboxes.cc3200BoxFlashing.browser.${ofw ? "cardTextOfw" : "cardText"}`)}
            </Paragraph>
            <Form layout="vertical" style={{ maxWidth: 480 }}>
                {build === undefined && !ofw && (
                    <Form.Item label={t("tonieboxes.cc3200BoxFlashing.browser.release")}>
                        <Select
                            value={release?.build}
                            onChange={setChosen}
                            loading={!releases}
                            options={releaseOptions(releases, t)}
                        />
                    </Form.Item>
                )}
                <Form.Item
                    label={t("tonieboxes.cc3200BoxFlashing.browser.host")}
                    validateStatus={hostTooLong ? "error" : undefined}
                    help={
                        hostTooLong ? t("tonieboxes.cc3200BoxFlashing.hostnameTooLong") : undefined
                    }
                    extra={
                        seenHost
                            ? t("tonieboxes.cc3200BoxFlashing.browser.hostSeen", { host: seenHost })
                            : t("tonieboxes.cc3200BoxFlashing.browser.hostHint")
                    }
                >
                    <Input value={host} onChange={(e) => setHost(hostOnly(e.target.value))} />
                </Form.Item>
                <Form.Item
                    label={t("tonieboxes.cc3200BoxFlashing.browser.port")}
                    validateStatus={portInvalid ? "error" : undefined}
                    help={portInvalid ? t("tonieboxes.cc3200BoxFlashing.portInvalid") : undefined}
                >
                    <Input
                        value={port}
                        inputMode="numeric"
                        style={{ maxWidth: 140 }}
                        onChange={(e) => setPort(e.target.value.replace(/[^0-9]/g, ""))}
                    />
                </Form.Item>
            </Form>
            <Button
                type="primary"
                icon={<DownloadOutlined />}
                loading={busy}
                disabled={!host || hostTooLong || portInvalid || (!ofw && !release)}
                onClick={download}
            >
                {t("tonieboxes.cc3200BoxFlashing.browser.cardDownload")}
            </Button>
            <StatusLine
                busy={busy}
                text={t("tonieboxes.cc3200BoxFlashing.browser.cardBuilding")}
                result={result}
            />
        </>
    );
}
