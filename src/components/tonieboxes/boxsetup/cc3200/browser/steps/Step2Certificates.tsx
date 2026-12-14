import { useTranslation } from "react-i18next";
import { Button, Typography } from "antd";

import { Cc3200Box } from "../useCc3200Box";

const { Paragraph } = Typography;

const k = "tonieboxes.cc3200BoxFlashing.browser.";

/** the box's certificates to teddyCloud, teddyCloud's CA onto the box */
export function Step2Certificates({ box }: { box: Cc3200Box }) {
    const { t } = useTranslation();
    return (
        <>
            <Paragraph>{t(k + "certsText")}</Paragraph>
            <Button
                type="primary"
                disabled={box.busy || !box.connected || box.certsDone || box.mac.length !== 12}
                onClick={box.certificates}
            >
                {t(k + "certsRun")}
            </Button>
        </>
    );
}
