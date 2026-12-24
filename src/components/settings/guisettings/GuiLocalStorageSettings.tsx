import { Alert, Button, Collapse, Divider, Typography, Upload } from "antd";
import type { UploadProps } from "antd";
import { CloudDownloadOutlined, CloudUploadOutlined, UploadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useGuiLocalSettings } from "./hooks/useGUILocalSettings";

const { Paragraph, Title, Text } = Typography;

export const GuiLocalStorageSettings = () => {
    const { t } = useTranslation();

    const {
        localSettings,
        settingKeys,
        exportLocalStorage,
        importFromJsonString,
        saveToServer,
        loadFromServer,
    } = useGuiLocalSettings();

    const beforeUpload: UploadProps["beforeUpload"] = (file) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const content = e.target?.result;
            if (typeof content === "string") {
                importFromJsonString(content);
            }
        };

        reader.readAsText(file);
        return false;
    };

    const items = settingKeys.map((key) => {
        const value = localSettings[key];

        return {
            key,
            label: <Text strong>{key}</Text>,
            children: (
                <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)}
                </pre>
            ),
        };
    });

    return (
        <>
            <Title level={2}>{t("settings.guiSettings.title")}</Title>
            <Divider />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {settingKeys.length > 0 && (
                    <Button type="primary" onClick={exportLocalStorage}>
                        {t("settings.guiSettings.exportSettings")}
                    </Button>
                )}

                <Upload beforeUpload={beforeUpload} showUploadList={false} accept=".json">
                    <Button icon={<UploadOutlined />}>
                        {t("settings.guiSettings.importSettings")}
                    </Button>
                </Upload>

                {settingKeys.length > 0 && (
                    <Button icon={<CloudUploadOutlined />} onClick={saveToServer}>
                        {t("settings.guiSettings.saveToServer")}
                    </Button>
                )}
                <Button icon={<CloudDownloadOutlined />} onClick={loadFromServer}>
                    {t("settings.guiSettings.loadFromServer")}
                </Button>
            </div>
            <Paragraph type="secondary">{t("settings.guiSettings.serverHint")}</Paragraph>

            {settingKeys.length === 0 ? (
                <Alert type="info" title={t("settings.guiSettings.noLocalSettings")} />
            ) : (
                <Collapse accordion items={items} />
            )}
        </>
    );
};
