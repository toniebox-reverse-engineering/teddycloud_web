import React from "react";
import {
    Button,
    Divider,
    Dropdown,
    Input,
    Space,
    Switch,
    Tooltip,
    Typography,
    Upload,
    theme,
} from "antd";
import { useTranslation } from "react-i18next";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import {
    EllipsisOutlined,
    FolderAddOutlined,
    InboxOutlined,
    LinkOutlined,
    OrderedListOutlined,
    ScissorOutlined,
} from "@ant-design/icons";
import { DndContext } from "@dnd-kit/core";
import { MAX_FILES } from "../../../constants/numbers";
import { MyUploadFile } from "../../../utils/audio/audioEncoder";
import { DraggableUploadListItem } from "../common/elements/DraggableUploadListItem";
import { useEncoder } from "./hooks/useEncoder";
import { useDirectoryCreate } from "../common/hooks/useCreateDirectory";
import { DirectoryTreeSelect } from "../common/elements/DirectoryTreeSelect";
import CreateDirectoryModal from "../common/modals/CreateDirectoryModal";
import { canHover } from "../../../utils/browser/browserUtils";

const { useToken } = theme;

export const Encoder: React.FC = () => {
    const { t } = useTranslation();
    const { token } = useToken();

    const {
        fileList,
        joinedFiles,
        chapterFiles,
        splitFiles,
        hasInvalidSplit,
        uploading,
        processing,
        tafFilename,
        hasInvalidChars,
        useFrontendEncoding,
        useFrontendEncodingSetting,

        // Actions
        setUseFrontendEncoding,
        sortFileListAlphabeticallyLiteral,
        sortFileListAlphabeticallyNatural,
        clearFileList,
        toggleJoin,
        toggleChapters,
        toggleSplit,
        changeSplit,
        handleFileNameInputChange,
        handleUpload,
        handleWasmUpload,

        // DnD / Upload
        sensor,
        onDragEnd,
        uploadProps,
        onRemoveUpload,

        // Directory tree
        directoryTree,

        // CreateDirectory / Encoder
        setRebuildList,

        // Helper
        invalidCharactersAsString,
    } = useEncoder();

    const {
        open: isCreateDirectoryModalOpen,
        createDirectoryPath,
        createDirectoryInputKey,
        hasNewDirectoryInvalidChars,
        isCreateDirectoryButtonDisabled,
        inputCreateDirectoryRef,
        openCreateDirectoryModal,
        closeCreateDirectoryModal,
        handleCreateDirectoryInputChange,
        createDirectory,
    } = useDirectoryCreate({
        directoryTree,
        selectNewNode: true,
        setRebuildList,
    });

    const sortMenu = [
        {
            key: "literal",
            label: t("tonies.encoder.sortAlphabeticallyLiteral"),
            onClick: () => sortFileListAlphabeticallyLiteral(),
            disabled: uploading,
        },
        {
            key: "natural",
            label: t("tonies.encoder.sortAlphabeticallyNatural"),
            onClick: () => sortFileListAlphabeticallyNatural(),
            disabled: uploading,
        },
    ];

    // which of the buttons for tracks are on the page, see DraggableUploadListItem
    const tracksHint = {
        join: !useFrontendEncoding && fileList.length > 1,
        chapters:
            !useFrontendEncoding &&
            fileList.some(({ name }) => !name.toLowerCase().endsWith(".taf")),
        split: !useFrontendEncoding && fileList.length > 0,
    };

    return (
        <>
            <Space orientation="vertical" style={{ display: "flex" }}>
                <DndContext sensors={[sensor]} onDragEnd={onDragEnd}>
                    <SortableContext
                        items={fileList.map((i) => i.uid)}
                        strategy={verticalListSortingStrategy}
                        disabled={uploading}
                    >
                        <Upload.Dragger
                            {...uploadProps}
                            disabled={uploading}
                            itemRender={(originNode, file) => (
                                <DraggableUploadListItem
                                    originNode={originNode}
                                    fileList={fileList}
                                    file={file as MyUploadFile}
                                    onRemove={onRemoveUpload}
                                    disabled={uploading}
                                    tracks={
                                        // only the server knows how to do this
                                        useFrontendEncoding
                                            ? undefined
                                            : {
                                                  joined: joinedFiles.includes(file.uid),
                                                  chapters: chapterFiles.includes(file.uid),
                                                  split: splitFiles[file.uid],
                                                  onToggleJoin: toggleJoin,
                                                  onToggleChapters: toggleChapters,
                                                  onToggleSplit: toggleSplit,
                                                  onChangeSplit: changeSplit,
                                              }
                                    }
                                />
                            )}
                        >
                            <p className="ant-upload-drag-icon">
                                <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">
                                {t("tonies.encoder.uploadText", {
                                    maxFiles: MAX_FILES,
                                })}
                            </p>
                            <p className="ant-upload-hint">{t("tonies.encoder.uploadHint")}</p>
                        </Upload.Dragger>
                    </SortableContext>
                </DndContext>

                {fileList.length > 0 ? (
                    <>
                        {tracksHint.join || tracksHint.chapters || tracksHint.split ? (
                            // the buttons only have a tooltip, which a touch screen does not show;
                            // a screen reader already gets the same words from the buttons
                            <Typography.Text type="secondary" aria-hidden>
                                {tracksHint.join && (
                                    <div>
                                        <LinkOutlined /> {t("tonies.encoder.joinWithPrevious")}
                                    </div>
                                )}
                                {tracksHint.chapters && (
                                    <div>
                                        <OrderedListOutlined />{" "}
                                        {t("tonies.encoder.chaptersAsTracks")}
                                    </div>
                                )}
                                {tracksHint.split && (
                                    <div>
                                        <ScissorOutlined /> {t("tonies.encoder.splitInside")}
                                    </div>
                                )}
                            </Typography.Text>
                        ) : null}
                        <Space
                            orientation="horizontal"
                            style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "flex-start",
                                flexWrap: "wrap",
                            }}
                        >
                            <Space.Compact>
                                <Button
                                    style={{ width: "unset" }}
                                    onClick={() => sortFileListAlphabeticallyLiteral()}
                                    disabled={uploading}
                                >
                                    {t("tonies.encoder.sortAlphabeticallyLiteral")}
                                </Button>{" "}
                                <Dropdown
                                    menu={{ items: sortMenu }}
                                    disabled={uploading}
                                    placement="bottomRight"
                                    trigger={["click"]}
                                >
                                    <Button style={{ width: "unset" }}>
                                        <EllipsisOutlined />
                                    </Button>
                                </Dropdown>
                            </Space.Compact>

                            <Button
                                type="default"
                                disabled={uploading}
                                style={{ marginRight: 16 }}
                                onClick={clearFileList}
                            >
                                {t("tonies.encoder.clearList")}
                            </Button>
                        </Space>
                        <Divider />
                        <div style={{ width: "100%" }} className="encoder">
                            <Space orientation="vertical" style={{ width: "100%" }}>
                                <Space.Compact
                                    className="encoder-save-compact"
                                    orientation="horizontal"
                                    style={{
                                        width: "100%",
                                        display: "flex",
                                        alignItems: "flex-end",
                                        justifyContent: "flex-end",
                                    }}
                                >
                                    <Input
                                        type="text"
                                        className="encoder-save-label"
                                        style={{
                                            maxWidth: 180,
                                            borderTopRightRadius: 0,
                                            borderBottomRightRadius: 0,
                                        }}
                                        disabled
                                        value={t("tonies.encoder.saveAs")}
                                    />

                                    <DirectoryTreeSelect
                                        className="encoder-save-dir"
                                        directoryTree={directoryTree}
                                        disabled={processing || uploading}
                                        placeholder={t(
                                            "fileBrowser.moveFile.destinationPlaceholder",
                                        )}
                                    />

                                    <Tooltip
                                        open={!canHover ? false : undefined}
                                        title={t("fileBrowser.createDirectory.createDirectory")}
                                    >
                                        <Button
                                            className="encoder-save-btn"
                                            disabled={uploading || processing}
                                            icon={<FolderAddOutlined />}
                                            onClick={() => {
                                                const basePath = directoryTree.getPathFromNodeId(
                                                    directoryTree.treeNodeId,
                                                );
                                                openCreateDirectoryModal(basePath);
                                            }}
                                            style={{ borderRadius: 0 }}
                                        />
                                    </Tooltip>

                                    <Input
                                        className="encoder-save-name"
                                        suffix=".taf"
                                        required
                                        value={tafFilename}
                                        style={{ maxWidth: 300 }}
                                        status={
                                            (fileList.length > 0 && tafFilename === "") ||
                                            hasInvalidChars
                                                ? "error"
                                                : ""
                                        }
                                        onChange={handleFileNameInputChange}
                                        disabled={uploading || processing}
                                    />
                                </Space.Compact>
                                {hasInvalidChars ? (
                                    <div style={{ textAlign: "end", color: token.colorErrorText }}>
                                        {t("inputValidator.invalidCharactersDetected", {
                                            invalidChar: invalidCharactersAsString,
                                        })}
                                    </div>
                                ) : null}
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "row",
                                        justifyContent: "flex-end",
                                        alignItems: "center",
                                        marginTop: 8,
                                        gap: 16,
                                    }}
                                >
                                    <Switch
                                        checkedChildren={t("tonies.encoder.browserSideEncoding")}
                                        unCheckedChildren={t("tonies.encoder.serverSideEncoding")}
                                        defaultChecked={useFrontendEncodingSetting}
                                        checked={useFrontendEncoding}
                                        onChange={setUseFrontendEncoding}
                                        disabled={uploading || processing}
                                    />
                                    <Button
                                        type="primary"
                                        onClick={
                                            useFrontendEncoding ? handleWasmUpload : handleUpload
                                        }
                                        disabled={
                                            fileList.length === 0 ||
                                            tafFilename === "" ||
                                            hasInvalidChars ||
                                            (!useFrontendEncoding && hasInvalidSplit)
                                        }
                                        loading={uploading || processing}
                                    >
                                        {uploading
                                            ? processing
                                                ? t("tonies.encoder.processing")
                                                : t("tonies.encoder.uploading")
                                            : t("tonies.encoder.encode")}
                                    </Button>
                                </div>
                            </Space>
                        </div>
                    </>
                ) : null}
            </Space>

            {isCreateDirectoryModalOpen && (
                <CreateDirectoryModal
                    open={isCreateDirectoryModalOpen}
                    createDirectoryPath={createDirectoryPath}
                    createDirectoryInputKey={createDirectoryInputKey}
                    hasNewDirectoryInvalidChars={hasNewDirectoryInvalidChars}
                    isCreateDirectoryButtonDisabled={isCreateDirectoryButtonDisabled}
                    inputRef={inputCreateDirectoryRef}
                    onInputChange={handleCreateDirectoryInputChange}
                    onClose={closeCreateDirectoryModal}
                    onCreate={createDirectory}
                />
            )}
        </>
    );
};
