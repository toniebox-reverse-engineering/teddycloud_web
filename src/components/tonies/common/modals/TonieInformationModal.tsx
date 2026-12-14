import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Typography, Button, Tooltip, Flex, Popconfirm, Space } from "antd";

import { Record } from "../../../../types/fileBrowserTypes";
import { TonieCardProps } from "../../../../types/tonieTypes";

import { TeddyCloudApi } from "../../../../api";
import { defaultAPIConfig } from "../../../../config/defaultApiConfig";

import ConfirmationDialog from "../../../common/modals/ConfirmationModal";

import { useTeddyCloud } from "../../../../provider/TeddyCloudProvider";
import { NotificationTypeEnum } from "../../../../types/teddyCloudNotificationTypes";
import { describeDownloadError } from "../utils/downloadError";
import { useAudioContext } from "../../../../provider/AudioProvider";
import { toImageSrc } from "../utils/imagePathUtils";
import { TafDownloadPanel, buildTafDownloadTracks } from "./TafTrackDownloadModal";
import { toSameOriginUrl } from "../../../../utils/downloads/tafDownload";
import { sanitizeDownloadName } from "../../../../utils/files/sanitizeDownloadName";
import { withBase } from "../../../../utils/basePath";
import { cfwApi } from "../../../../api/cfwApi";
import { useCfwTagSettingsVisible } from "../../../cfw/useCfwTagSettingsVisible";

const api = new TeddyCloudApi(defaultAPIConfig());

const { Text } = Typography;

type TonieCardTAFRecord = TonieCardProps | Record;

interface InformationModalProps {
    open: boolean;
    onClose: () => void;
    tonieCardOrTAFRecord: TonieCardTAFRecord;
    showSourceInfo?: boolean;
    readOnly?: boolean;
    lastRUIDs?: Array<[string, string, string]>;
    overlay?: string;
    onHide?: (ruid: string) => void;
    onVerify?: () => void;
    isVerifying?: boolean;
    onRedownload?: () => void;
    isRedownloading?: boolean;
}

const TonieInformationModal: React.FC<InformationModalProps> = ({
    open,
    onClose,
    tonieCardOrTAFRecord,
    showSourceInfo = false,
    readOnly,
    lastRUIDs,
    overlay,
    onHide,
    onVerify,
    isVerifying,
    onRedownload,
    isRedownloading,
}) => {
    const { t } = useTranslation();
    const { playAudio } = useAudioContext();
    const { addNotification } = useTeddyCloud();

    const [isConfirmHideModalOpen, setIsConfirmHideModalOpen] = useState(false);

    // show source information if alternative source is set
    const [informationFromSource, setInformationFromSource] = useState<boolean>(false);
    const [sourcePic, setSourcePic] = useState<string>("");
    const [sourceTracks, setSourceTracks] = useState<string[]>([]);

    // an event tag plays nothing, so its content's tracks do not apply
    const ruid = "ruid" in tonieCardOrTAFRecord ? tonieCardOrTAFRecord.ruid : "";
    const showCfw = useCfwTagSettingsVisible(open && Boolean(ruid));
    const [isEventTag, setIsEventTag] = useState(false);
    useEffect(() => {
        setIsEventTag(false);
        if (!showCfw) return;
        let current = true;
        cfwApi
            .tag(ruid)
            .then((tag) => current && setIsEventTag(tag.kind === "event"))
            .catch(() => undefined);
        return () => {
            current = false;
        };
    }, [showCfw, ruid]);

    useEffect(() => {
        if (
            showSourceInfo &&
            "sourceInfo" in tonieCardOrTAFRecord &&
            ((tonieCardOrTAFRecord.sourceInfo.picture !== tonieCardOrTAFRecord.tonieInfo.picture &&
                modelTitle !== sourceTitle) ||
                (tonieCardOrTAFRecord.sourceInfo.picture ===
                    tonieCardOrTAFRecord.tonieInfo.picture &&
                    modelTitle !== sourceTitle) ||
                tonieCardOrTAFRecord.sourceInfo.series !== tonieCardOrTAFRecord.tonieInfo.series ||
                tonieCardOrTAFRecord.sourceInfo.episode !==
                    tonieCardOrTAFRecord.tonieInfo.episode ||
                tonieCardOrTAFRecord.sourceInfo.tracks.join(".") !==
                    tonieCardOrTAFRecord.tonieInfo.tracks.join("."))
        ) {
            setInformationFromSource(true);
            setSourcePic(tonieCardOrTAFRecord.sourceInfo.picture);
            setSourceTracks(tonieCardOrTAFRecord.sourceInfo.tracks);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tonieCardOrTAFRecord, open]);

    const handlePlayPauseClick = async (url: string, startTime?: number) => {
        playAudio(
            url,
            showSourceInfo && "sourceInfo" in tonieCardOrTAFRecord
                ? tonieCardOrTAFRecord.sourceInfo
                : tonieCardOrTAFRecord.tonieInfo,
            tonieCardOrTAFRecord,
            startTime,
        );
    };

    const toniePlayedOn =
        lastRUIDs && "ruid" in tonieCardOrTAFRecord
            ? lastRUIDs
                  .filter(([ruid]) => ruid === tonieCardOrTAFRecord.ruid)
                  .map(([, ruidTime, boxName]) => ({ ruidTime, boxName }))
            : null;

    const tonieInfoString =
        tonieCardOrTAFRecord.tonieInfo?.series +
        (tonieCardOrTAFRecord?.tonieInfo?.episode
            ? " - " + tonieCardOrTAFRecord.tonieInfo?.episode
            : "") +
        (tonieCardOrTAFRecord.tonieInfo?.model
            ? " (" + tonieCardOrTAFRecord.tonieInfo?.model + ")"
            : "");

    const modelTitle =
        `${tonieCardOrTAFRecord.tonieInfo?.series}` +
        (tonieCardOrTAFRecord.tonieInfo?.episode
            ? ` - ${tonieCardOrTAFRecord.tonieInfo?.episode}`
            : "");

    const sourceTitle =
        "sourceInfo" in tonieCardOrTAFRecord
            ? `${tonieCardOrTAFRecord.sourceInfo?.series}` +
              (tonieCardOrTAFRecord.sourceInfo?.episode
                  ? ` - ${tonieCardOrTAFRecord.sourceInfo?.episode}`
                  : "")
            : "";

    const title = informationFromSource ? sourceTitle : modelTitle;

    const displayTrackTitles = informationFromSource
        ? sourceTracks
        : tonieCardOrTAFRecord.tonieInfo?.tracks;
    const displayTrackSeconds =
        "trackSeconds" in tonieCardOrTAFRecord
            ? tonieCardOrTAFRecord.trackSeconds
            : tonieCardOrTAFRecord.tafHeader?.trackSeconds;
    const displayLengthSeconds =
        "lengthSeconds" in tonieCardOrTAFRecord
            ? tonieCardOrTAFRecord.lengthSeconds
            : (tonieCardOrTAFRecord as Record).tafHeader?.lengthSeconds;

    const downloadTracks = buildTafDownloadTracks(
        displayTrackTitles,
        displayTrackSeconds,
        displayLengthSeconds,
    );

    const canDownloadAudio =
        "audioUrl" in tonieCardOrTAFRecord &&
        (!("exists" in tonieCardOrTAFRecord) || tonieCardOrTAFRecord.exists);
    const downloadContentUrl =
        canDownloadAudio && "audioUrl" in tonieCardOrTAFRecord
            ? withBase(toSameOriginUrl(tonieCardOrTAFRecord.audioUrl))
            : "";

    const trackSecondsMatchSourceTracks = (
        tonieCardOrTAFRecord: TonieCardTAFRecord,
        tracksLength: number,
    ) => {
        const trackSeconds =
            "trackSeconds" in tonieCardOrTAFRecord
                ? tonieCardOrTAFRecord.trackSeconds
                : tonieCardOrTAFRecord.tafHeader?.trackSeconds;
        return trackSeconds?.length === tracksLength;
    };

    // hide tag functions
    const showHideConfirmDialog = () => {
        setIsConfirmHideModalOpen(true);
    };

    const handleConfirmHide = () => {
        hideTag();
        setIsConfirmHideModalOpen(false);
    };

    const handleCancelHide = () => {
        setIsConfirmHideModalOpen(false);
    };

    const hideTag = async () => {
        if (onHide && "ruid" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.ruid) {
            try {
                await api.apiPostTeddyCloudContentJson(
                    tonieCardOrTAFRecord.ruid,
                    "hide=true",
                    overlay,
                );
                addNotification(
                    NotificationTypeEnum.Success,
                    t("tonies.messages.hideTonieSuccessful"),
                    t("tonies.messages.hideTonieSuccessfulDetails", {
                        ruid: tonieCardOrTAFRecord.ruid,
                    }),
                    t("tonies.navigationTitle"),
                );
                onHide(tonieCardOrTAFRecord.ruid);
            } catch (error) {
                addNotification(
                    NotificationTypeEnum.Error,
                    t("tonies.messages.hideTonieFailed"),
                    t("tonies.messages.hideTonieFailedDetails", {
                        ruid: tonieCardOrTAFRecord.ruid,
                    }) + error,
                    t("tonies.navigationTitle"),
                );
            }
        }
    };

    const confirmHideTonieModal = (
        <ConfirmationDialog
            title={t("tonies.confirmHideModal.title")}
            open={isConfirmHideModalOpen}
            okText={t("tonies.confirmHideModal.hide")}
            cancelText={t("tonies.confirmHideModal.cancel")}
            content={t("tonies.confirmHideModal.confirmHideDialog", {
                tonieToHide: tonieInfoString
                    ? tonieInfoString
                    : "uid" in tonieCardOrTAFRecord
                      ? tonieCardOrTAFRecord.uid
                      : "",
            })}
            handleOk={handleConfirmHide}
            handleCancel={handleCancelHide}
        />
    );

    const informationModalTitle = (
        <>
            <h3>
                {title
                    ? title
                    : "model" in tonieCardOrTAFRecord.tonieInfo &&
                        tonieCardOrTAFRecord.tonieInfo.model
                      ? t("tonies.unsetTonie") + " " + tonieCardOrTAFRecord.tonieInfo.model
                      : t("tonies.informationModal.unknownModel")}
                <br />
                {"uid" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.uid ? (
                    <Text type="secondary">{tonieCardOrTAFRecord.uid}</Text>
                ) : (
                    ""
                )}
            </h3>
        </>
    );

    const informationModalFooter = (
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
            <Space wrap>
                {"ruid" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.ruid && !readOnly ? (
                    <Button onClick={showHideConfirmDialog}>
                        {t("tonies.informationModal.hideTag")}
                    </Button>
                ) : null}
                {onVerify &&
                !readOnly &&
                "exists" in tonieCardOrTAFRecord &&
                tonieCardOrTAFRecord.exists ? (
                    <Tooltip title={t("tonies.informationModal.verifyFileHint")}>
                        <Button onClick={onVerify} loading={isVerifying} disabled={isRedownloading}>
                            {t("tonies.informationModal.verifyFile")}
                        </Button>
                    </Tooltip>
                ) : null}
                {onRedownload && !readOnly ? (
                    <Popconfirm
                        title={t("tonies.informationModal.redownloadConfirm")}
                        onConfirm={onRedownload}
                        okText={t("tonies.informationModal.redownload")}
                    >
                        <Button
                            danger={
                                "corrupt" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.corrupt
                            }
                            loading={isRedownloading}
                            disabled={isVerifying}
                        >
                            {t("tonies.informationModal.redownload")}
                        </Button>
                    </Popconfirm>
                ) : null}
            </Space>
            <Button type="primary" onClick={onClose}>
                {t("tonies.informationModal.ok")}
            </Button>
        </div>
    );

    const informationModal = (
        <>
            <Modal
                title={informationModalTitle}
                footer={informationModalFooter}
                open={open}
                keyboard={true}
                closable={true}
                mask={{ closable: true }}
                onCancel={onClose}
            >
                <div style={{ position: "relative" }}>
                    {
                        <img
                            src={toImageSrc(
                                tonieCardOrTAFRecord.tonieInfo?.picture?.trim()
                                    ? tonieCardOrTAFRecord.tonieInfo.picture
                                    : "/img_unknown.png",
                            )}
                            alt=""
                            style={{ width: "100%" }}
                        />
                    }
                    {informationFromSource ? (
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
                                src={toImageSrc(sourcePic)}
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
                    ) : (
                        ""
                    )}
                </div>
                {toniePlayedOn && toniePlayedOn.length > 0 ? (
                    <>
                        <strong>{t("tonies.lastPlayedOnModal.lastPlayedOnMessage")}:</strong>
                        <ul>
                            {toniePlayedOn.map(({ ruidTime, boxName }, index) => (
                                <li key={index}>
                                    {boxName}
                                    {ruidTime ? " (" + ruidTime + ")" : ""}
                                </li>
                            ))}
                        </ul>
                    </>
                ) : (
                    <></>
                )}
                <div>
                    {"valid" in tonieCardOrTAFRecord ? (
                        <p>
                            <strong>{t("tonies.infoModal.valid")}</strong>{" "}
                            {tonieCardOrTAFRecord.valid &&
                            !("corrupt" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.corrupt)
                                ? t("tonies.infoModal.yes")
                                : t("tonies.infoModal.no")}
                        </p>
                    ) : (
                        ""
                    )}
                    {"corrupt" in tonieCardOrTAFRecord && tonieCardOrTAFRecord.corrupt ? (
                        <p>
                            <strong>{t("tonies.infoModal.corrupt")}</strong>{" "}
                            <Text type="danger">{t("tonies.infoModal.yes")}</Text>
                        </p>
                    ) : (
                        ""
                    )}
                    {"exists" in tonieCardOrTAFRecord ? (
                        <p>
                            <strong>{t("tonies.infoModal.exists")}</strong>{" "}
                            {tonieCardOrTAFRecord.exists
                                ? t("tonies.infoModal.yes")
                                : t("tonies.infoModal.no")}
                        </p>
                    ) : (
                        ""
                    )}
                    {isEventTag ? (
                        <></>
                    ) : downloadTracks.length > 0 ? (
                        <>
                            <strong>{t("tonies.infoModal.tracklist")}</strong>
                            {canDownloadAudio ? (
                                <TafDownloadPanel
                                    tracks={downloadTracks}
                                    contentUrl={downloadContentUrl}
                                    baseFilename={sanitizeDownloadName(
                                        sourceTitle || modelTitle || "download",
                                    )}
                                    onPlayTrack={
                                        trackSecondsMatchSourceTracks(
                                            tonieCardOrTAFRecord,
                                            downloadTracks.length,
                                        )
                                            ? (startSeconds) =>
                                                  handlePlayPauseClick(
                                                      downloadContentUrl,
                                                      startSeconds,
                                                  )
                                            : undefined
                                    }
                                />
                            ) : (
                                <Flex vertical gap={4} style={{ textAlign: "left" }}>
                                    {downloadTracks.map((track) => (
                                        <div key={track.number}>
                                            {track.number}.{" "}
                                            {track.title ||
                                                t("tonies.tafDownload.unnamedTrack", {
                                                    number: track.number,
                                                })}
                                        </div>
                                    ))}
                                </Flex>
                            )}
                        </>
                    ) : canDownloadAudio ? (
                        <TafDownloadPanel
                            tracks={[]}
                            contentUrl={downloadContentUrl}
                            baseFilename={sanitizeDownloadName(
                                sourceTitle || modelTitle || "download",
                            )}
                        />
                    ) : (
                        <></>
                    )}
                </div>
            </Modal>
            {confirmHideTonieModal}
        </>
    );

    return informationModal;
};

export default TonieInformationModal;
