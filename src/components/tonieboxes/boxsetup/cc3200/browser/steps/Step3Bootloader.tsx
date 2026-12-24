import { useTranslation } from "react-i18next";
import { Button, Typography } from "antd";

import { Cc3200Box } from "../useCc3200Box";

const { Paragraph } = Typography;

const k = "tonieboxes.cc3200BoxFlashing.browser.";

/** the SD bootloader's preloader into /sys/mcuimg.bin, the original bootloader kept */
export function Step3Bootloader({ box }: { box: Cc3200Box }) {
    const { t } = useTranslation();
    return (
        <>
            <Paragraph>{t(k + "bootloaderText")}</Paragraph>
            <Button
                type="primary"
                disabled={box.busy || !box.connected || box.bootloaderDone}
                onClick={box.bootloader}
            >
                {t(k + "bootloaderRun")}
            </Button>
        </>
    );
}
