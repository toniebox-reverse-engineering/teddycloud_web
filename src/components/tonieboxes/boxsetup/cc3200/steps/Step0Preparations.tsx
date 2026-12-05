import { Typography, Alert } from "antd";
import { useTranslation } from "react-i18next";

import { TonieboxWifiGuide } from "../../common/elements/TonieboxWifiGuide";
import { Uart3v3Hint } from "../../common/elements/Uart3v3Hint";
import { installCC3200Tool } from "../elements/InstallCC3200Tool";
import { ConnectCC3200Explanation } from "../elements/ConnectCC3200Explanation";
import { WarningFilled } from "@ant-design/icons";
import { HwTool } from "../legacy/CC3200LegacyFlashingGuide";

const { Paragraph } = Typography;

interface Step0PreparationsProps {
    hwTool: HwTool;
    onHwToolChange: (tool: HwTool) => void;
}

export const Step0Preparations: React.FC<Step0PreparationsProps> = ({ hwTool, onHwToolChange }) => {
    const { t } = useTranslation();

    return (
        <>
            <h3>{t("tonieboxes.boxFlashingCommon.preparations")}</h3>
            <Alert
                type="error"
                showIcon
                icon={<WarningFilled />}
                title={t("tonieboxes.warningUseAtYourOwnRisk")}
                description={t("tonieboxes.warningUseAtYourOwnRiskText")}
                style={{ marginBottom: 16 }}
            />
            <Alert
                type="warning"
                closable={{ closeIcon: true, "aria-label": "close" }}
                showIcon
                title={t("tonieboxes.hintLatestFirmwareTitle")}
                description={
                    <>
                        <Paragraph>{t("tonieboxes.hintLatestFirmware")}</Paragraph>
                        <Paragraph>
                            {t("tonieboxes.hintLatestFirmwareFactoryResetCC3200")}
                        </Paragraph>
                    </>
                }
                style={{ marginBottom: 16 }}
            />

            <Paragraph>
                <TonieboxWifiGuide />
            </Paragraph>

            {installCC3200Tool()}

            <h4>{t("tonieboxes.cc3200BoxFlashing.connectToToniebox")}</h4>
            <ConnectCC3200Explanation
                hwTool={hwTool}
                onHwToolChange={onHwToolChange}
                uartHint={<Uart3v3Hint />}
            />
            <Paragraph>{t("tonieboxes.cc3200BoxFlashing.connectToTonieboxProceed")}</Paragraph>
        </>
    );
};
