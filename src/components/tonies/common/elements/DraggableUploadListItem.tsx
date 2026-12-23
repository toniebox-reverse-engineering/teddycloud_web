import React, { useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button, Input, Typography } from "antd";
import {
    DeleteOutlined,
    LinkOutlined,
    OrderedListOutlined,
    ScissorOutlined,
} from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { humanFileSize } from "../../../../utils/files/humanFileSize";
import { MyUploadFile } from "../../../../utils/audio/audioEncoder";
import { parseTrackStarts } from "../../../../utils/audio/serverEncoder";

const { Text } = Typography;

interface DraggableUploadListItemProps {
    originNode: React.ReactElement<any, string | React.JSXElementConstructor<any>>;
    fileList: MyUploadFile<any>[];
    file: MyUploadFile<any>;
    onRemove: (file: MyUploadFile) => void;
    disabled: boolean;
    /** How the file becomes tracks, where the encoder can be told. */
    tracks?: {
        joined: boolean;
        chapters: boolean;
        /** the track starts typed for the file, undefined while it has no field for them */
        split?: string;
        onToggleJoin: (file: MyUploadFile) => void;
        onToggleChapters: (file: MyUploadFile) => void;
        onToggleSplit: (file: MyUploadFile) => void;
        onChangeSplit: (file: MyUploadFile, text: string) => void;
    };
}

export const DraggableUploadListItem = ({
    originNode,
    fileList,
    file,
    onRemove,
    disabled,
    tracks,
}: DraggableUploadListItemProps) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: file.uid,
    });

    const { t } = useTranslation();

    const draggingStyle: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const splitInvalid =
        tracks?.split !== undefined && parseTrackStarts(tracks.split) === undefined;
    const splitErrorId = useId();
    // the field takes the focus when its button opens it, not when the list is drawn again
    const splitOpened = useRef(false);

    return (
        // the file is dragged by its row; the field for its track starts moves along, outside of it
        <div ref={setNodeRef} style={draggingStyle} className={isDragging ? "is-dragging" : ""}>
            <div style={{ cursor: "move" }} {...attributes} {...listeners}>
                <div className="ant-upload-list-item ant-upload-list-item-undefined">
                    <div className="ant-upload-list-item-thumbnail ant-upload-list-item-file">
                        <span role="img" aria-label="file" className="anticon anticon-file">
                            {fileList.indexOf(file) + 1}.
                        </span>
                    </div>
                    <span className="ant-upload-list-item-name" title={file.name}>
                        <span className="">{file.name}</span>
                        <br />
                        <Text type="secondary">{humanFileSize(file.size ? file.size : -1)}</Text>
                    </span>
                    <span
                        className="ant-upload-list-item-actions picture"
                        style={{ display: "flex", gap: 4 }}
                    >
                        {tracks && fileList.indexOf(file) > 0 && (
                            <Button
                                title={t("tonies.encoder.joinWithPrevious")}
                                aria-pressed={tracks.joined}
                                type={tracks.joined ? "primary" : "default"}
                                onClick={() => tracks.onToggleJoin(file)}
                                disabled={disabled}
                                icon={
                                    <LinkOutlined
                                        style={tracks.joined ? { color: "inherit" } : undefined}
                                    />
                                }
                            />
                        )}
                        {tracks && !file.name.toLowerCase().endsWith(".taf") && (
                            <Button
                                title={t("tonies.encoder.chaptersAsTracks")}
                                aria-pressed={tracks.chapters}
                                type={tracks.chapters ? "primary" : "default"}
                                onClick={() => tracks.onToggleChapters(file)}
                                disabled={disabled}
                                icon={
                                    <OrderedListOutlined
                                        style={tracks.chapters ? { color: "inherit" } : undefined}
                                    />
                                }
                            />
                        )}
                        {tracks && (
                            <Button
                                title={t("tonies.encoder.splitInside")}
                                aria-pressed={tracks.split !== undefined}
                                type={tracks.split !== undefined ? "primary" : "default"}
                                onClick={() => {
                                    splitOpened.current = tracks.split === undefined;
                                    tracks.onToggleSplit(file);
                                }}
                                disabled={disabled}
                                icon={
                                    <ScissorOutlined
                                        style={
                                            tracks.split !== undefined
                                                ? { color: "inherit" }
                                                : undefined
                                        }
                                    />
                                }
                            />
                        )}
                        <Button
                            title={t("tonies.encoder.removeFile")}
                            onClick={() => onRemove(file)}
                            disabled={disabled}
                            icon={<DeleteOutlined />}
                        />
                    </span>
                </div>
            </div>
            {tracks && tracks.split !== undefined && (
                <>
                    <Input
                        style={{ marginTop: 4 }}
                        prefix={<ScissorOutlined aria-hidden />}
                        aria-label={t("tonies.encoder.splitInside")}
                        aria-invalid={splitInvalid}
                        aria-describedby={splitInvalid ? splitErrorId : undefined}
                        placeholder={t("tonies.encoder.splitPlaceholder")}
                        status={splitInvalid ? "error" : undefined}
                        value={tracks.split}
                        onChange={(event) => tracks.onChangeSplit(file, event.target.value)}
                        disabled={disabled}
                        autoFocus={splitOpened.current}
                    />
                    {splitInvalid && (
                        <Text type="danger" id={splitErrorId}>
                            {t("tonies.encoder.splitInvalid")}
                        </Text>
                    )}
                </>
            )}
        </div>
    );
};
