import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Collapse, Steps, Typography } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

import { ResetMode } from "./protocol";
import { CC3200SdCard, useCc3200Releases } from "./CC3200SdCard";
import { StatusLine } from "./StatusLine";
import { useCc3200Box } from "./useCc3200Box";
import { Acks, Step0Prepare } from "./steps/Step0Prepare";
import { Step1Connect } from "./steps/Step1Connect";
import { Step2Certificates } from "./steps/Step2Certificates";
import { Step3Bootloader } from "./steps/Step3Bootloader";

const { Text } = Typography;

const k = "tonieboxes.cc3200BoxFlashing.browser.";

/**
 * A CC3200 box set up from the browser: backup, certificates and CA, the SD bootloader's preloader,
 * and the card content, all from the release package teddyCloud keeps.
 */
export function CC3200BrowserSetup({ onShowBoxes }: { onShowBoxes: () => void }) {
    const { t } = useTranslation();
    const releases = useCc3200Releases();
    const [build, setBuild] = useState<number | undefined>();
    const release = releases?.find((r) => r.build === build) ?? releases?.[0];
    // the custom firmware, or the original firmware with the HackieboxNG patches; the custom
    // firmware needs a release package in the library
    const [firmware, setFirmware] = useState<"ofw" | "cfw">();
    const ofw = (firmware ?? (releases?.length ? "cfw" : "ofw")) === "ofw";

    const [step, setStep] = useState(0);
    const [gateway, setGateway] = useState(true);
    const [reset, setReset] = useState<ResetMode>("dtr");
    const [acks, setAcks] = useState<Acks>({ risk: false, fw: false, uart: false });
    const box = useCc3200Box({ gateway, reset, ofw, build: release?.build });

    if (!("serial" in navigator))
        return <Alert type="warning" showIcon title={t(k + "noSerial")} />;
    if (window.location.protocol !== "https:")
        return <Alert type="warning" showIcon title={t(k + "https")} />;

    const steps = [
        <Step0Prepare
            acks={acks}
            onAcksChange={setAcks}
            releases={releases}
            build={release?.build}
            onBuildChange={setBuild}
            ofw={ofw}
            onFirmwareChange={setFirmware}
            gateway={gateway}
            onGatewayChange={setGateway}
            reset={reset}
            onResetChange={setReset}
        />,
        <Step1Connect box={box} />,
        <Step2Certificates box={box} />,
        <Step3Bootloader box={box} />,
        <>
            <CC3200SdCard build={release?.build} mac={box.mac} ofw={ofw} onSaved={box.disconnect} />
            <Alert type="info" showIcon title={t(k + "showBoxesHint")} style={{ marginTop: 16 }} />
        </>,
    ];

    // each step needs the one before done: the first two always, certificates and bootloader can be
    // skipped on purpose (done before, e.g. by hand), after a question
    const canGo = [
        (ofw || !!releases?.length) && acks.risk && acks.fw && (gateway || acks.uart),
        box.backupSaved && box.mac.length === 12,
        box.certsDone,
        box.bootloaderDone,
        true,
    ];
    const blocked = [
        ofw || releases?.length ? t(k + "acksFirst") : t(k + "releaseNone"),
        !box.backupSaved ? t(k + "backupFirst") : t(k + "macFirst"),
    ];
    const skip = [
        null,
        null,
        { title: t(k + "certsSkip"), text: t(k + "certsSkipText") },
        { title: t(k + "bootloaderSkip"), text: t(k + "bootloaderSkipText") },
    ];
    const goTo = async (n: number) => {
        if (box.busy) return;
        if (n <= step) return setStep(n);
        for (let i = step; i < n; i++) {
            if (canGo[i]) continue;
            const ask = skip[i];
            setStep(i);
            if (!ask) {
                box.setResult({ ok: false, text: blocked[i] });
                return;
            }
            if (!(await box.confirm(ask.title, ask.text, t(k + "skipAnyway"), true))) return;
        }
        box.setResult(null);
        setStep(n);
    };

    const titles = [
        t(k + "stepPrepare"),
        t(k + "connect"),
        t(k + "certs"),
        t(k + "bootloader"),
        t(k + "card"),
    ];
    return (
        <>
            {box.modalContext}
            <Steps
                current={step}
                onChange={goTo}
                items={titles.map((title, i) => ({
                    title,
                    disabled: box.busy,
                    status: i === step ? "process" : i < step ? "finish" : "wait",
                }))}
            />
            <div style={{ marginTop: 24 }}>{steps[step]}</div>
            <StatusLine
                busy={box.busy}
                text={box.status}
                progress={box.progress}
                result={box.result}
            />
            <div
                style={{
                    marginTop: 24,
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                }}
            >
                {step > 0 ? (
                    <Button
                        icon={<LeftOutlined />}
                        disabled={box.busy}
                        onClick={() => goTo(step - 1)}
                    >
                        {t("tonieboxes.cc3200BoxFlashing.previous")}
                    </Button>
                ) : (
                    <div />
                )}
                {step < steps.length - 1 ? (
                    <Button
                        icon={<RightOutlined />}
                        iconPlacement="end"
                        disabled={box.busy}
                        onClick={() => goTo(step + 1)}
                    >
                        {t("tonieboxes.cc3200BoxFlashing.next")}
                    </Button>
                ) : (
                    <Button type="primary" onClick={onShowBoxes}>
                        {t("tonieboxes.cc3200BoxFlashing.checkBoxes")}
                    </Button>
                )}
            </div>
            <Collapse
                style={{ marginTop: 24 }}
                size="small"
                items={[
                    {
                        key: "log",
                        label: `${t(k + "log")} · ${box.connected ? t(k + "connected") : t(k + "notConnected")}`,
                        children: (
                            <>
                                <div
                                    style={{
                                        fontFamily: "monospace",
                                        fontSize: 12,
                                        maxHeight: 300,
                                        overflow: "auto",
                                        whiteSpace: "pre-wrap",
                                    }}
                                >
                                    {box.log.map((l, i) => (
                                        <div key={i}>{l}</div>
                                    ))}
                                    {box.log.length === 0 && <Text type="secondary">-</Text>}
                                </div>
                                {box.connected && (
                                    <Button
                                        size="small"
                                        style={{ marginTop: 8 }}
                                        disabled={box.busy}
                                        onClick={box.disconnect}
                                    >
                                        {t(k + "disconnect")}
                                    </Button>
                                )}
                            </>
                        ),
                    },
                ]}
            />
        </>
    );
}
