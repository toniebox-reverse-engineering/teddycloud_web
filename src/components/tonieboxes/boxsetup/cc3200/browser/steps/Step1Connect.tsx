import { useTranslation } from "react-i18next";
import { Alert, Button, Form, Input, Typography } from "antd";

import { Cc3200Box } from "../useCc3200Box";

const { Paragraph } = Typography;

const k = "tonieboxes.cc3200BoxFlashing.browser.";

/** connect and back up the box: flash dump and files, its MAC from the client certificate */
export function Step1Connect({ box }: { box: Cc3200Box }) {
    const { t } = useTranslation();
    return (
        <>
            <Paragraph>{t(k + "connectText")}</Paragraph>
            <Button
                type="primary"
                disabled={box.busy || box.connected}
                onClick={box.connectAndBackUp}
            >
                {t(k + "connect")}
            </Button>
            {box.hasBackup && (
                <div style={{ marginTop: 16 }}>
                    {box.failed.length > 0 && (
                        <Alert
                            type="warning"
                            showIcon
                            title={t(k + "backupFailed", {
                                list: box.failed
                                    .map((f) => {
                                        const text = t(k + "errors." + f.key, f.values);
                                        return f.name && !f.values.name
                                            ? `${f.name}: ${text}`
                                            : text;
                                    })
                                    .join("; "),
                            })}
                            style={{ marginBottom: 16 }}
                        />
                    )}
                    <Form layout="vertical" style={{ maxWidth: 480 }}>
                        <Form.Item label={t(k + "mac")} extra={t(k + "macHint")}>
                            <Input
                                value={box.mac}
                                style={{ fontFamily: "monospace" }}
                                onChange={(e) =>
                                    box.setMac(
                                        e.target.value
                                            .replace(/[^0-9a-fA-F]/g, "")
                                            .toLowerCase()
                                            .slice(0, 12),
                                    )
                                }
                            />
                        </Form.Item>
                    </Form>
                    {box.storedName && (
                        <Alert
                            type="success"
                            showIcon
                            title={t(k + "backupStored", { name: box.storedName })}
                            style={{ marginBottom: 16 }}
                        />
                    )}
                    <Button onClick={box.downloadBackup}>{t(k + "downloadBackup")}</Button>
                </div>
            )}
        </>
    );
}
