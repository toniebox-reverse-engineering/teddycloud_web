import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, Checkbox, Tag, Tooltip, Typography, theme } from "antd";
import {
    CloudSyncOutlined,
    DownloadOutlined,
    EditOutlined,
    InfoCircleOutlined,
    LoadingOutlined,
    PlayCircleOutlined,
    RetweetOutlined,
    StopOutlined,
    WarningOutlined,
} from "@ant-design/icons";

import { TonieCardProps, TonieInfo } from "../../../types/tonieTypes";

import { defaultAPIConfig } from "../../../config/defaultApiConfig";
import { TeddyCloudApi } from "../../../api";

import TonieInformationModal from "../common/modals/TonieInformationModal";
import { toLanguageCode, LanguageFlagIcon } from "../../common/icons/LanguageFlagIcon";
import { useTeddyCloud } from "../../../provider/TeddyCloudProvider";
import { NotificationTypeEnum } from "../../../types/teddyCloudNotificationTypes";
import { EditTonieModal } from "./modals/EditTonieModal";
import { SelectAudioFileResult, SelectAudioModal } from "../common/modals/SelectAudioModal";
import { useAudioContext } from "../../../provider/AudioProvider";
import { CustomModelEditor } from "../custommodel/CustomModelEditor";
import { toModelKey, useCustomModelKeys } from "../hooks/useCustomModelKeys";
import { toImageSrc } from "../common/utils/imagePathUtils";
import { useTonieCardActions } from "./hooks/useTonieCardActions";
import { useTooltipInfoByModel } from "./hooks/useTooltipInfoByModel";
import { getInfoForTooltip } from "./utils/tooltipInfo";
import { useTonieCardSaveFlow } from "./hooks/useTonieCardSaveFlow";
import { TooltipInfo, ValidateStatus } from "../../../types/tonieCardTypes";
import { backendUrl } from "../../../utils/basePath";
import { locateModelAudioInLibrary } from "../../../utils/teddycloud/modelAudioResolution";

const api = new TeddyCloudApi(defaultAPIConfig());

const { Meta } = Card;
const { Text } = Typography;
const { useToken } = theme;

export const TonieCard: React.FC<{
    tonieCard: TonieCardProps;
    lastRUIDs: Array<[string, string, string]>;
    overlay: string;
    readOnly: boolean;
    defaultLanguage?: string;
    showSourceInfo?: boolean;
    onHide: (ruid: string) => void;
    onUpdate: (updatedTonieCard: TonieCardProps) => void;
    selectionMode?: boolean;
    selected?: boolean;
    onToggleSelect: (ruid: string) => void;
    /** global resume waits for a user to choose a position */
    resumeConflict?: boolean;
}> = ({
    tonieCard,
    lastRUIDs,
    overlay,
    readOnly,
    defaultLanguage = "",
    showSourceInfo = true,
    onHide,
    onUpdate,
    selectionMode = false,
    selected = false,
    onToggleSelect,
    resumeConflict = false,
}) => {
    const { t } = useTranslation();
    const { token } = useToken();
    const {
        addNotification,
        addLoadingNotification,
        closeLoadingNotification,
        toniesCloudAvailable,
    } = useTeddyCloud();
    const { playAudio } = useAudioContext();

    const [isCreateModelModalOpen, setIsCreateModelModalOpen] = useState(false);
    const [isEditModelModalOpen, setIsEditModelModalOpen] = useState(false);

    // ------------------------
    // UI / Modal State
    // ------------------------

    const [keyRadioStreamSearch, setKeyRadioStreamSearch] = useState(0);
    const [keyTonieArticleSearch, setKeyTonieArticleSearch] = useState(0);
    const [keySelectFileFileBrowser, setKeySelectFileFileBrowser] = useState(0);

    const [isInformationModalOpen, setInformationModalOpen] = useState(false);
    // result of a file check, passed to the list when the information modal closes
    const [verified, setVerified] = useState<{
        checked: TonieCardProps;
        card: TonieCardProps;
    } | null>(null);
    // a check of an older version of this card is outdated
    const verifiedTonieCard = verified?.checked === tonieCard ? verified.card : null;
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSelectFileModalOpen, setSelectFileModalOpen] = useState(false);
    const [selectedModelDisplayText, setSelectedModelDisplayText] = useState<string>("");

    // ------------------------
    // Form / Input State
    // ------------------------

    const [selectedModel, setSelectedModel] = useState<string>(tonieCard.tonieInfo.model || "");
    const [selectedSource, setSelectedSource] = useState<string>(tonieCard.source || "");
    const [tempSelectedSource, setTempSelectedSource] = useState<string>(tonieCard.source || "");
    // Last file picked in the file browser, incl. the model the backend resolved for it.
    const [pickedSource, setPickedSource] = useState<SelectAudioFileResult | null>(null);
    // Library path of the model's audio, located on demand via "Set audio from model".
    const [locatedModelAudio, setLocatedModelAudio] = useState<{
        model: string;
        path: string;
    } | null>(null);
    const [isLocatingModelAudio, setIsLocatingModelAudio] = useState(false);

    const customModelKeys = useCustomModelKeys(isEditModalOpen);
    const isSelectedModelCustom = customModelKeys.has(toModelKey(selectedModel));

    useEffect(() => {
        const model = tonieCard.tonieInfo.model || "";
        setSelectedModel(model);
        if (model && tonieCard.tonieInfo.series) {
            const episode = tonieCard.tonieInfo.episode || "";
            setSelectedModelDisplayText(
                `[${model}] ${tonieCard.tonieInfo.series}${episode ? ` - ${episode}` : ""}`,
            );
        } else {
            setSelectedModelDisplayText("");
        }
    }, [tonieCard.tonieInfo.model, tonieCard.tonieInfo.series, tonieCard.tonieInfo.episode]);

    useEffect(() => {
        setSelectedSource(tonieCard.source || "");
        setTempSelectedSource(tonieCard.source || "");
    }, [tonieCard.source]);

    const [inputValidationModel, setInputValidationModel] = useState<{
        validateStatus: ValidateStatus;
        help: string;
    }>({
        validateStatus: "",
        help: "",
    });

    const [inputValidationSource, setInputValidationSource] = useState<{
        validateStatus: ValidateStatus;
        help: string;
    }>({
        validateStatus: "",
        help: "",
    });

    // The "model audio not found" hint refers to the model it was searched for.
    useEffect(() => {
        setInputValidationSource((prev) =>
            prev.validateStatus === "warning" ? { validateStatus: "", help: "" } : prev,
        );
    }, [selectedModel]);

    // ------------------------
    // Derived data
    // ------------------------

    const modelTitle =
        `${tonieCard.tonieInfo.series}` +
        (tonieCard.tonieInfo.episode ? ` - ${tonieCard.tonieInfo.episode}` : "");

    const sourceTitle =
        "sourceInfo" in tonieCard
            ? `${tonieCard.sourceInfo.series}` +
              (tonieCard.sourceInfo.episode ? ` - ${tonieCard.sourceInfo.episode}` : "")
            : "";

    const showSourceInfoPicture =
        showSourceInfo &&
        "sourceInfo" in tonieCard &&
        ((tonieCard.sourceInfo.picture !== tonieCard.tonieInfo.picture &&
            modelTitle !== sourceTitle) ||
            (tonieCard.sourceInfo.picture === tonieCard.tonieInfo.picture &&
                modelTitle !== sourceTitle));

    const toniePlayedOn = lastRUIDs
        .filter(([ruid]) => ruid === tonieCard.ruid)
        .map(([, ruidTime, boxName]) => ({ ruidTime, boxName }));

    const picture =
        tonieCard.tonieInfo.picture && tonieCard.tonieInfo.picture.trim() !== ""
            ? tonieCard.tonieInfo.picture
            : "/img_unknown.png";
    const pictureLooksUnknown = picture.endsWith("img_unknown.png");

    const hasPendingChanges =
        selectedSource !== (tonieCard.source || "") ||
        selectedModel !== (tonieCard.tonieInfo.model || "");

    // ------------------------
    // API helper
    // ------------------------

    const fetchUpdatedTonieCard = async () => {
        try {
            const updatedTonieCard = await api.apiGetTagInfo(tonieCard.ruid, overlay);
            onUpdate(updatedTonieCard);
        } catch (error) {
            addNotification(
                NotificationTypeEnum.Error,
                t("tonies.messages.errorFetchingUpdatedCard"),
                t("tonies.messages.errorFetchingUpdatedCardDetails", {
                    model: modelTitle,
                    ruid: tonieCard.ruid,
                }).replace(' "" ', "") + error,
                t("tonies.title"),
            );
        }
    };

    // Model info of the selected audio. The backend already resolves it from the TAF header
    // (sourceInfo for the assigned source, tonieInfo for files picked in the file browser),
    // so no library lookup is needed here.
    const selectedAudioInfo = ((): Partial<TonieInfo> | undefined => {
        const source = selectedSource.trim();
        if (!source) return undefined;
        if (pickedSource && pickedSource.path === selectedSource) return pickedSource.tonieInfo;
        if (locatedModelAudio && locatedModelAudio.path === selectedSource) {
            return { model: locatedModelAudio.model };
        }
        if (selectedSource === (tonieCard.source || "")) {
            if ("sourceInfo" in tonieCard && tonieCard.sourceInfo) return tonieCard.sourceInfo;
            // sourceInfo is only sent when the audio model differs from the tonie model.
            if (source.startsWith("lib://")) return tonieCard.tonieInfo;
        }
        return undefined;
    })();
    const audioModel = (selectedAudioInfo?.model || "").trim();
    const modelAudioPath =
        locatedModelAudio && toModelKey(locatedModelAudio.model) === toModelKey(selectedModel)
            ? locatedModelAudio.path
            : null;

    const { tooltipInfoByModel } = useTooltipInfoByModel({
        isEditModalOpen,
        selectedModel,
        audioModel,
        overlay,
    });

    const {
        handleLiveClick,
        handleNoCloudClick,
        handleBackgroundDownload,
        handleRedownload,
        handleVerify,
        isBackgroundDownloading,
        isVerifying,
    } = useTonieCardActions({
        tonieCard,
        overlay,
        modelTitle,
        t,
        addNotification,
        addLoadingNotification,
        closeLoadingNotification,
        fetchUpdatedTonieCard,
        onVerified: (card, checked) => setVerified({ checked, card }),
    });

    // ------------------------
    // Handlers – playback
    // ------------------------

    const handlePlayPauseClick = (url: string) => {
        playAudio(
            url,
            showSourceInfoPicture ? tonieCard.sourceInfo : tonieCard.tonieInfo,
            tonieCard,
        );
    };

    const { handleSaveChanges } = useTonieCardSaveFlow({
        tonieCard,
        overlay,
        modelTitle,
        selectedModel,
        selectedSource,
        audioModel,
        modelAudioPath,
        fetchUpdatedTonieCard,
        setIsEditModalOpen,
        setInputValidationModel,
        setInputValidationSource,
        t,
        addNotification,
        handleNoCloudClick,
        handleLiveClick,
    });

    // ------------------------
    // Handlers – File selection
    // ------------------------

    const handleCancelSelectFile = () => {
        setTempSelectedSource(selectedSource);
        setSelectFileModalOpen(false);
    };

    const handleFileSelected = (result: SelectAudioFileResult) => {
        setPickedSource(result);
        setSelectedSource(result.path);
        setTempSelectedSource(result.path);
        setSelectFileModalOpen(false);
    };

    const showFileSelectModal = () => {
        setKeySelectFileFileBrowser((prev) => prev + 1);
        setSelectFileModalOpen(true);
    };

    // ------------------------
    // Handlers – Search
    // ------------------------

    const searchModelResultChanged = (_newValue: string) => {
        // Model search is now decoupled from the model value input.
    };

    const searchRadioResultChanged = (newValue: string) => {
        setSelectedSource(newValue);
    };

    // ------------------------
    // Handlers – Modals
    // ------------------------

    const showModelModal = () => {
        const model = tonieCard.tonieInfo.model || "";
        setSelectedModel(model);
        setSelectedSource(tonieCard.source || "");
        setTempSelectedSource(tonieCard.source || "");
        setPickedSource(null);
        setLocatedModelAudio(null);
        if (model && tonieCard.tonieInfo.series) {
            const episode = tonieCard.tonieInfo.episode || "";
            setSelectedModelDisplayText(
                `[${model}] ${tonieCard.tonieInfo.series}${episode ? ` - ${episode}` : ""}`,
            );
        } else {
            setSelectedModelDisplayText("");
        }
        setKeyRadioStreamSearch((prev) => prev + 1);
        setKeyTonieArticleSearch((prev) => prev + 1);
        setIsEditModalOpen(true);
    };

    const handleSetAudioFromModel = async () => {
        const model = selectedModel.trim();
        if (!model) return;
        setIsLocatingModelAudio(true);
        try {
            const result = await locateModelAudioInLibrary(model, overlay);
            if (result.path) {
                setLocatedModelAudio({ model, path: result.path });
                setSelectedSource(result.path);
                setTempSelectedSource(result.path);
                setInputValidationSource({ validateStatus: "", help: "" });
            } else {
                setInputValidationSource({
                    validateStatus: "warning",
                    help: result.hasMapping
                        ? t("tonies.editModal.setAudioFromModelUnavailableInLibrary")
                        : t("tonies.editModal.setAudioFromModelNoMapping"),
                });
            }
        } finally {
            setIsLocatingModelAudio(false);
        }
    };

    const modelInfoFromTonie = selectedModel as unknown as TooltipInfo;
    const audioInfoFromSource: TooltipInfo = selectedAudioInfo ?? {};
    const renderInfoTooltip = (
        kind: "model" | "audio",
        modelName: string,
        includeAudioPath: boolean,
        overrideAudioPath?: string,
    ) => {
        const info = getInfoForTooltip({
            kind,
            modelName,
            tooltipInfoByModel,
            modelInfoFromTonie,
            audioInfoFromSource,
        });
        const headingKey =
            kind === "audio"
                ? "tonies.editModal.audioInfoHeading"
                : "tonies.editModal.modelInfoHeading";
        const headingDefault = kind === "audio" ? "Audio Info" : "Model Info";
        const audioPath = (overrideAudioPath || selectedSource || tonieCard.source || "").trim();
        const rows = [
            {
                label: t("tonies.editModal.modelInfoSeries", { defaultValue: "Series" }),
                value: info?.series,
            },
            {
                label: t("tonies.editModal.modelInfoEpisode", { defaultValue: "Episode" }),
                value: info?.episode,
            },
            { label: t("tonies.editModal.modelInfoNo", { defaultValue: "No" }), value: info?.no },
            {
                label: t("tonies.editModal.modelInfoTitle", { defaultValue: "Title" }),
                value: info?.title,
            },
            {
                label: t("tonies.editModal.modelInfoRelease", { defaultValue: "Release" }),
                value: info?.release,
            },
            {
                label: t("tonies.editModal.modelInfoLanguage", { defaultValue: "Language" }),
                value: info?.language,
            },
            {
                label: t("tonies.editModal.modelInfoCategory", { defaultValue: "Category" }),
                value: info?.category,
            },
            ...(includeAudioPath
                ? [
                      {
                          label: t("tonies.editModal.modelInfoAudioPath", {
                              defaultValue: "Audio Path",
                          }),
                          value: audioPath,
                      },
                  ]
                : []),
        ].filter((r) => Boolean(String(r.value || "").trim()));
        return (
            <div style={{ maxWidth: 420 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                    {t(headingKey, { defaultValue: headingDefault })}
                </div>
                <div style={{ marginBottom: 4 }}>
                    <strong>
                        {t("tonies.editModal.modelInfoModel", { defaultValue: "Model" })}:
                    </strong>{" "}
                    {modelName || t("tonies.unsetTonie")}
                </div>
                {rows.length === 0 ? (
                    <span>{t("tonies.informationModal.unknownModel")}</span>
                ) : (
                    rows.map((r) => (
                        <div key={r.label}>
                            <strong>{r.label}:</strong> {r.value}
                        </div>
                    ))
                )}
            </div>
        );
    };

    const currentModelForTooltip = (selectedModel || "").trim();

    const editModalTitle = (
        <>
            <h3>
                {t("tonies.editModal.title")}
                {tonieCard.tonieInfo.model ? " (" + tonieCard.tonieInfo.model + ")" : ""}
            </h3>
            {tonieCard.tonieInfo.series ? <Text type="secondary">{modelTitle}</Text> : " "}
        </>
    );

    // ------------------------
    // Card actions
    // ------------------------

    const infoAction = (
        <InfoCircleOutlined
            key="info"
            onClick={() => {
                setInformationModalOpen(true);
            }}
        />
    );

    const playAction =
        tonieCard.valid || (tonieCard.source || "").startsWith("http") ? (
            <PlayCircleOutlined
                key="playpause"
                onClick={() =>
                    handlePlayPauseClick(
                        tonieCard.valid ? backendUrl(tonieCard.audioUrl) : tonieCard.source,
                    )
                }
            />
        ) : tonieCard.downloadTriggerUrl && tonieCard.downloadTriggerUrl.length > 0 && !readOnly ? (
            !toniesCloudAvailable ? (
                <Tooltip title={t("tonies.connectionToBoxineNotAvailable")}>
                    <div style={{ position: "relative", display: "inline-block" }}>
                        <StopOutlined
                            style={{
                                position: "absolute",
                                top: 4,
                                left: 0,
                                color: token.colorError,
                            }}
                        />
                        <DownloadOutlined />
                    </div>
                </Tooltip>
            ) : isBackgroundDownloading ? (
                <LoadingOutlined key="download" spin />
            ) : (
                <DownloadOutlined key="download" onClick={handleBackgroundDownload} />
            )
        ) : (
            <Tooltip placement="top" title={t("tonies.noPlayableContentHint")}>
                <PlayCircleOutlined
                    key="playpause"
                    style={{ cursor: "default", color: token.colorTextDisabled }}
                />
            </Tooltip>
        );

    const cloudAction = (
        <CloudSyncOutlined
            key="nocloud"
            className={tonieCard.nocloud ? "no-cloud" : "cloud"}
            style={
                readOnly
                    ? {
                          cursor: "default",
                          color: tonieCard.nocloud ? token.colorError : token.colorTextDisabled,
                      }
                    : {
                          color: tonieCard.nocloud ? token.colorError : token.colorTextDescription,
                      }
            }
            onClick={readOnly ? undefined : handleNoCloudClick}
        />
    );

    const liveAction = (
        <RetweetOutlined
            key="live"
            className={tonieCard.live ? "live" : "not-live"}
            style={
                readOnly
                    ? {
                          cursor: "default",
                          color: tonieCard.live ? token.colorError : token.colorTextDisabled,
                      }
                    : { color: tonieCard.live ? token.colorError : token.colorTextDescription }
            }
            onClick={readOnly ? undefined : handleLiveClick}
        />
    );

    const languageCode = toLanguageCode(tonieCard.tonieInfo.language);
    const defaultLanguageCode = toLanguageCode(defaultLanguage);
    const languageTooltipKey = languageCode;
    const actions = readOnly
        ? [infoAction, playAction, cloudAction, liveAction]
        : [
              infoAction,
              <EditOutlined key="edit" onClick={showModelModal} />,
              playAction,
              cloudAction,
              liveAction,
          ];

    // ------------------------
    // Render
    // ------------------------

    return (
        <>
            <Card
                hoverable={false}
                key={tonieCard.ruid}
                size="small"
                style={{
                    background: selected ? token.colorBgTextHover : token.colorBgContainerDisabled,
                    borderTop:
                        toniePlayedOn && toniePlayedOn.length > 0 ? "3px #1677ff inset" : "reset",
                    paddingTop: toniePlayedOn && toniePlayedOn.length > 0 ? "unset" : 2,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                }}
                title={
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                            {tonieCard.tonieInfo.series
                                ? tonieCard.tonieInfo.series
                                : tonieCard.tonieInfo.model
                                  ? tonieCard.tonieInfo.model
                                  : t("tonies.unsetTonie")}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            {(verifiedTonieCard ?? tonieCard).corrupt ? (
                                <Tooltip placement="top" zIndex={2} title={t("tonies.corruptHint")}>
                                    <WarningOutlined
                                        role="button"
                                        tabIndex={0}
                                        aria-label={t("tonies.corruptHint")}
                                        style={{ color: token.colorError, fontSize: 18 }}
                                        onClick={() => setInformationModalOpen(true)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                setInformationModalOpen(true);
                                            }
                                        }}
                                    />
                                </Tooltip>
                            ) : null}
                            {resumeConflict ? (
                                <Tooltip
                                    placement="top"
                                    zIndex={2}
                                    title={t("cfw.resume.conflict")}
                                >
                                    <Tag color="warning" style={{ marginInlineEnd: 0 }}>
                                        {t("cfw.resume.conflictBadge")}
                                    </Tag>
                                </Tooltip>
                            ) : null}
                            {languageCode && languageCode !== defaultLanguageCode ? (
                                <Tooltip
                                    placement="top"
                                    zIndex={2}
                                    title={t("languageUtil." + languageTooltipKey)}
                                >
                                    <Text style={{ height: 20, width: "auto" }}>
                                        <LanguageFlagIcon
                                            name={languageCode.split("-")[1].toUpperCase()}
                                            height={20}
                                        />
                                    </Text>
                                </Tooltip>
                            ) : null}
                            {readOnly ? null : selectionMode ? (
                                <Checkbox
                                    checked={selected}
                                    onChange={() =>
                                        onToggleSelect && onToggleSelect(tonieCard.ruid)
                                    }
                                />
                            ) : null}
                        </div>
                    </div>
                }
                cover={
                    <div style={{ position: "relative" }}>
                        <img
                            alt={`${tonieCard.tonieInfo.series} - ${tonieCard.tonieInfo.episode}`}
                            src={toImageSrc(picture)}
                            style={
                                pictureLooksUnknown
                                    ? { padding: 8, paddingTop: 10, width: "100%" }
                                    : { padding: 8, width: "100%" }
                            }
                        />
                        {showSourceInfoPicture ? (
                            <Tooltip
                                title={
                                    `${sourceTitle}`
                                        ? t("tonies.alternativeSource", {
                                              originalTonie: '"' + modelTitle + '"',
                                              assignedContent: '"' + sourceTitle + '"',
                                          }).replace(' "" ', " ")
                                        : t("tonies.alternativeSourceUnknown", {
                                              originalTonie: '"' + modelTitle + '"',
                                          }).replace(' "" ', " ")
                                }
                                placement="bottom"
                            >
                                <img
                                    src={toImageSrc(tonieCard.sourceInfo.picture)}
                                    alt=""
                                    style={{
                                        bottom: 0,
                                        padding: 8,
                                        position: "absolute",
                                        right: 20,
                                        height: "50%",
                                        width: "auto",
                                    }}
                                />
                            </Tooltip>
                        ) : null}
                    </div>
                }
                actions={actions}
            >
                <Meta
                    title={tonieCard.tonieInfo.episode || tonieCard.uid}
                    description={tonieCard.tonieInfo.episode ? tonieCard.uid : undefined}
                />
            </Card>

            {isInformationModalOpen && (
                <TonieInformationModal
                    open={isInformationModalOpen}
                    onClose={() => {
                        setInformationModalOpen(false);
                        if (verifiedTonieCard) {
                            setVerified(null);
                            onUpdate(verifiedTonieCard);
                        }
                    }}
                    tonieCardOrTAFRecord={verifiedTonieCard ?? tonieCard}
                    showSourceInfo={showSourceInfo}
                    readOnly={readOnly}
                    lastRUIDs={lastRUIDs}
                    onHide={onHide}
                    overlay={overlay}
                    onVerify={handleVerify}
                    isVerifying={isVerifying}
                    onRedownload={
                        (verifiedTonieCard ?? tonieCard).redownloadUrl && toniesCloudAvailable
                            ? () => handleRedownload((verifiedTonieCard ?? tonieCard).redownloadUrl)
                            : undefined
                    }
                    isRedownloading={isBackgroundDownloading}
                />
            )}

            {isSelectFileModalOpen && (
                <SelectAudioModal
                    open={isSelectFileModalOpen}
                    onClose={handleCancelSelectFile}
                    onSelect={handleFileSelected}
                    keySelectFileFileBrowser={keySelectFileFileBrowser}
                    initialPath={tempSelectedSource || selectedSource}
                />
            )}

            {isEditModalOpen && (
                <EditTonieModal
                    open={isEditModalOpen}
                    title={editModalTitle}
                    onCancel={() => setIsEditModalOpen(false)}
                    onSave={handleSaveChanges}
                    ruid={tonieCard.ruid}
                    selectedSource={selectedSource}
                    onSelectedSourceChange={(value) => {
                        setSelectedSource(value);
                        setTempSelectedSource(value);
                    }}
                    originalSource={tonieCard.source || ""}
                    inputValidationSource={inputValidationSource}
                    setInputValidationSource={setInputValidationSource}
                    keyRadioStreamSearch={keyRadioStreamSearch}
                    onSearchRadioChange={searchRadioResultChanged}
                    selectedModel={selectedModel}
                    onSelectedModelChange={(value) => {
                        setSelectedModel(value);
                        setInputValidationModel({ validateStatus: "", help: "" });
                        if (!value) {
                            setSelectedModelDisplayText("");
                        } else if (value === tonieCard.tonieInfo.model) {
                            const m = tonieCard.tonieInfo.model || "";
                            const s = tonieCard.tonieInfo.series || "";
                            const e = tonieCard.tonieInfo.episode || "";
                            setSelectedModelDisplayText(
                                m && s ? `[${m}] ${s}${e ? ` - ${e}` : ""}` : "",
                            );
                        }
                    }}
                    originalModel={tonieCard.tonieInfo.model || ""}
                    inputValidationModel={inputValidationModel}
                    setInputValidationModel={setInputValidationModel}
                    keyTonieArticleSearch={keyTonieArticleSearch}
                    onSearchModelChange={searchModelResultChanged}
                    hasPendingChanges={hasPendingChanges}
                    onOpenFileSelectModal={showFileSelectModal}
                    modelAudioPath={modelAudioPath}
                    onSetAudioFromModel={handleSetAudioFromModel}
                    isLocatingModelAudio={isLocatingModelAudio}
                    modelDisplayText={selectedModelDisplayText}
                    onCreateNewModel={() => setIsCreateModelModalOpen(true)}
                    onEditModel={() => setIsEditModelModalOpen(true)}
                    isSelectedModelCustom={isSelectedModelCustom}
                    modelReadOnly={false}
                    onModelSelectResult={(result) => {
                        setSelectedModel(result.value);
                        setSelectedModelDisplayText(result.selectionText);
                    }}
                    modelInfoTooltip={
                        currentModelForTooltip
                            ? renderInfoTooltip(
                                  "model",
                                  currentModelForTooltip,
                                  Boolean(modelAudioPath),
                                  modelAudioPath || undefined,
                              )
                            : undefined
                    }
                    audioInfoTooltip={
                        audioModel ? renderInfoTooltip("audio", audioModel, true) : undefined
                    }
                    audioModel={audioModel}
                    onSetModelFromAudio={() => {
                        const m = audioModel;
                        if (!m) return;
                        setSelectedModel(m);
                        const series = (audioInfoFromSource?.series || "").trim();
                        const episode = (audioInfoFromSource?.episode || "").trim();
                        setSelectedModelDisplayText(
                            series ? `[${m}] ${series}${episode ? ` - ${episode}` : ""}` : `[${m}]`,
                        );
                    }}
                />
            )}

            {isEditModelModalOpen && (
                <CustomModelEditor
                    open={isEditModelModalOpen}
                    onClose={() => setIsEditModelModalOpen(false)}
                    mode="edit-single"
                    initialModel={selectedModel}
                    onUpdated={(model, selectionText) => {
                        setSelectedModel(model);
                        setSelectedModelDisplayText(selectionText || `[${model}]`);
                        setIsEditModelModalOpen(false);
                        setIsEditModalOpen(true);
                    }}
                />
            )}

            {isCreateModelModalOpen && (
                <CustomModelEditor
                    open={isCreateModelModalOpen}
                    onClose={() => setIsCreateModelModalOpen(false)}
                    mode="create-single"
                    onCreated={(model, selectionText) => {
                        setSelectedModel(model);
                        setSelectedModelDisplayText(selectionText || `[${model}]`);
                        setIsCreateModelModalOpen(false);
                        setIsEditModalOpen(true);
                    }}
                />
            )}
        </>
    );
};
