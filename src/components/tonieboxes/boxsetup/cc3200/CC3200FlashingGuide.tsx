import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Divider, Radio, Typography } from "antd";

import { BoxVersionsEnum } from "../../../../types/tonieboxTypes";

import AvailableBoxesModal from "../common/modals/AvailableBoxesModal";
import { CC3200BrowserSetup } from "./browser/CC3200BrowserSetup";
import { CC3200SdCard } from "./browser/CC3200SdCard";

const { Paragraph } = Typography;

export type HwTool = "uart" | "esp32c3";

/** in the browser over Web Serial, or only the SD card content */
type Way = "browser" | "card";

export const CC3200BoxFlashingGuide: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const [way, setWay] = useState<Way>(searchParams.get("way") === "card" ? "card" : "browser");
    const [isOpenAvailableBoxesModal, setIsOpenAvailableBoxesModal] = useState(false);

    return (
        <>
            <h1>{t("tonieboxes.cc3200BoxFlashing.title")}</h1>
            <Divider>{t("tonieboxes.cc3200BoxFlashing.title")}</Divider>

            <Radio.Group
                value={way}
                onChange={(e) => setWay(e.target.value)}
                optionType="button"
                buttonStyle="solid"
                style={{ marginBottom: 24 }}
                options={[
                    {
                        value: "browser",
                        label: t("tonieboxes.cc3200BoxFlashing.browser.wayBrowser"),
                    },
                    { value: "card", label: t("tonieboxes.cc3200BoxFlashing.browser.wayCard") },
                ]}
            />

            {/* kept while another way is shown: the box may still be connected or written to */}
            <div style={{ display: way === "browser" ? undefined : "none" }}>
                <CC3200BrowserSetup onShowBoxes={() => setIsOpenAvailableBoxesModal(true)} />
            </div>
            {way === "card" && (
                <>
                    <Paragraph>{t("tonieboxes.cc3200BoxFlashing.browser.cardOnlyText")}</Paragraph>
                    <Alert
                        type="warning"
                        showIcon
                        title={t("tonieboxes.cc3200BoxFlashing.browser.cardOnlyCfg")}
                        style={{ marginBottom: 16 }}
                    />
                    <CC3200SdCard />
                </>
            )}

            <Paragraph style={{ marginTop: 24 }}>
                <Paragraph>{t("tonieboxes.cc3200BoxFlashing.hintLegacyApproach")}</Paragraph>
                <Paragraph>
                    <Button onClick={() => navigate("/tonieboxes/boxsetup/cc3200/legacy")}>
                        {t("tonieboxes.cc3200BoxFlashing.legacy.navigationTitle")}
                    </Button>
                </Paragraph>
            </Paragraph>

            <AvailableBoxesModal
                boxVersion={BoxVersionsEnum.cc3200}
                isOpen={isOpenAvailableBoxesModal}
                onClose={() => setIsOpenAvailableBoxesModal(false)}
            />
        </>
    );
};
