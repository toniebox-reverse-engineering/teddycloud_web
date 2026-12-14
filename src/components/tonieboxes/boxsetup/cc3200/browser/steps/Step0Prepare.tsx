import { useTranslation } from "react-i18next";
import { Alert, Checkbox, Form, Radio, Select, Typography } from "antd";
import { WarningFilled } from "@ant-design/icons";

import { CfwImage } from "../../../../../../api/cfwApi";
import { ResetMode } from "../protocol";
import { releaseOptions } from "../CC3200SdCard";
import { ConnectCC3200Explanation } from "../../elements/ConnectCC3200Explanation";
import { Uart3v3Hint } from "../../../common/elements/Uart3v3Hint";

const { Paragraph } = Typography;

const k = "tonieboxes.cc3200BoxFlashing.browser.";

export interface Acks {
    risk: boolean;
    fw: boolean;
    uart: boolean;
}

interface Step0PrepareProps {
    acks: Acks;
    onAcksChange: (acks: Acks) => void;
    releases: CfwImage[] | null;
    build?: number;
    onBuildChange: (build: number) => void;
    ofw: boolean;
    onFirmwareChange: (firmware: "ofw" | "cfw") => void;
    gateway: boolean;
    onGatewayChange: (gateway: boolean) => void;
    reset: ResetMode;
    onResetChange: (reset: ResetMode) => void;
}

/** the warnings to acknowledge, the firmware and how the box is connected */
export function Step0Prepare({
    acks,
    onAcksChange,
    releases,
    build,
    onBuildChange,
    ofw,
    onFirmwareChange,
    gateway,
    onGatewayChange,
    reset,
    onResetChange,
}: Step0PrepareProps) {
    const { t } = useTranslation();
    return (
        <>
            <Paragraph>{t(k + "intro")}</Paragraph>
            <Alert
                type="error"
                showIcon
                icon={<WarningFilled />}
                title={t("tonieboxes.warningUseAtYourOwnRisk")}
                description={
                    <>
                        <Paragraph>{t("tonieboxes.warningUseAtYourOwnRiskText")}</Paragraph>
                        <Checkbox
                            checked={acks.risk}
                            onChange={(e) => onAcksChange({ ...acks, risk: e.target.checked })}
                        >
                            <b>{t(k + "ackRisk")}</b>
                        </Checkbox>
                    </>
                }
                style={{ marginBottom: 16 }}
            />
            <Alert
                type="warning"
                showIcon
                title={t("tonieboxes.hintLatestFirmwareTitle")}
                description={
                    <>
                        <Paragraph>{t("tonieboxes.hintLatestFirmware")}</Paragraph>
                        <Paragraph>
                            {t("tonieboxes.hintLatestFirmwareFactoryResetCC3200")}
                        </Paragraph>
                        <Checkbox
                            checked={acks.fw}
                            onChange={(e) => onAcksChange({ ...acks, fw: e.target.checked })}
                        >
                            <b>{t(k + "ackFw")}</b>
                        </Checkbox>
                    </>
                }
                style={{ marginBottom: 16 }}
            />
            <Form layout="vertical" style={{ maxWidth: 480 }}>
                <Form.Item
                    label={t(k + "firmware")}
                    extra={
                        ofw
                            ? t(k + "firmwareOfwText")
                            : releases?.length === 0
                              ? t(k + "releaseNone")
                              : undefined
                    }
                >
                    <Radio.Group
                        value={ofw ? "ofw" : "cfw"}
                        onChange={(e) => onFirmwareChange(e.target.value)}
                        optionType="button"
                        options={[
                            { value: "ofw", label: t(k + "firmwareOfw") },
                            {
                                value: "cfw",
                                label: t(k + "firmwareCfw"),
                                disabled: !releases?.length,
                            },
                        ]}
                    />
                </Form.Item>
                {!ofw && (
                    <Form.Item label={t(k + "release")}>
                        <Select
                            value={build}
                            onChange={onBuildChange}
                            loading={!releases}
                            options={releaseOptions(releases, t)}
                        />
                    </Form.Item>
                )}
                <Form.Item label={t(k + "hwTool")}>
                    <Radio.Group
                        value={gateway ? "gw" : "uart"}
                        onChange={(e) => onGatewayChange(e.target.value === "gw")}
                        optionType="button"
                        options={[
                            { value: "gw", label: t(k + "hwEsp32c3") },
                            { value: "uart", label: t(k + "hwUart") },
                        ]}
                    />
                </Form.Item>
                {!gateway && (
                    <Form.Item label={t(k + "reset")}>
                        <Radio.Group
                            value={reset}
                            onChange={(e) => onResetChange(e.target.value)}
                            optionType="button"
                            options={[
                                { value: "dtr", label: t(k + "resetDtr") },
                                { value: "manual", label: t(k + "resetManual") },
                            ]}
                        />
                    </Form.Item>
                )}
            </Form>
            <h4>{t("tonieboxes.cc3200BoxFlashing.connectToToniebox")}</h4>
            <ConnectCC3200Explanation
                hwTool={gateway ? "esp32c3" : "uart"}
                uartHint={
                    <Uart3v3Hint
                        checked={acks.uart}
                        onCheckedChange={(checked) => onAcksChange({ ...acks, uart: checked })}
                        checkboxLabel={<b>{t(k + "ackUart")}</b>}
                    />
                }
            />
        </>
    );
}
