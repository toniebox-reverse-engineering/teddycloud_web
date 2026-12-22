import React from "react";
import {
    Alert,
    AutoComplete,
    Button,
    Col,
    Collapse,
    Form,
    Input,
    Row,
    Space,
    Typography,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useTranslation } from "react-i18next";
import type { FormInstance } from "antd/es/form";

import { toPreviewableImageUrl } from "../common/utils/imagePathUtils";
import { languageOptions, toLanguageCode } from "../../common/icons/LanguageFlagIcon";
import { SortableTrackRow } from "./input/SortableTrackRow";
import type { CustomEntry, FormValues } from "./types/customModelEditorTypes";
import { formatTrackTime, toTrackArray, toTrackDurations } from "./utils/customModelEditorUtils";

// dnd-kit does not take 0 as an id, the key of the first row
const trackRowId = (key: React.Key) => `track-${key}`;

type AudioLibraryPathInputProps = {
    audioId: string;
    hash: string;
    storedPath: string;
    overlay?: string;
    placeholder: string;
    disabled?: boolean;
    changedInputStyle: (changed: boolean) => React.CSSProperties | undefined;
    areAudioPairsChanged: boolean;
    isUnchanged: boolean;
    onClear: () => void;
    onUndo: () => void;
    onBrowse: () => void;
};

type DisablePerFieldMap = {
    no: boolean;
    model: boolean;
    title: boolean;
    episodes: boolean;
    series: boolean;
    release: boolean;
    language: boolean;
    category: boolean;
    pic: boolean;
    audioPairs: boolean;
    tracks: boolean;
};

interface CustomModelFormProps {
    form: FormInstance<FormValues>;
    selectedIsDeleted: boolean;
    disablePerFieldInMultiSelect: DisablePerFieldMap;
    changedInputStyle: (changed: boolean) => React.CSSProperties | undefined;
    isFieldChanged: (field: PropertyKey) => boolean;
    runCollectImagePathsWhenNeeded: () => void;
    imagePathOptions: string[];
    categoryOptions: string[];
    selectedPic?: string;
    setImageManagerOpen: (open: boolean) => void;
    setPreviewUrl: (url: string) => void;
    setPreviewOpen: (open: boolean) => void;
    areAudioPairsChanged: boolean;
    areTracksChanged: boolean;
    warningBorderColor: string;
    currentBaselineEntry: CustomEntry | null;
    overlay: string;
    setTargetAudioPairIndex: (idx: number | null) => void;
    setKeySelectAudioFileBrowser: React.Dispatch<React.SetStateAction<number>>;
    setSelectAudioModalOpen: (open: boolean) => void;
    AudioLibraryPathInputComponent: React.ComponentType<AudioLibraryPathInputProps>;
    /** Track starts (seconds) of the linked file, when known. */
    fileTrackSeconds?: number[];
    /** Total length (seconds) of the linked file, when known. */
    fileLengthSeconds?: number;
}

export const CustomModelForm: React.FC<CustomModelFormProps> = ({
    form,
    selectedIsDeleted,
    disablePerFieldInMultiSelect,
    changedInputStyle,
    isFieldChanged,
    runCollectImagePathsWhenNeeded,
    imagePathOptions,
    categoryOptions,
    selectedPic,
    setImageManagerOpen,
    setPreviewUrl,
    setPreviewOpen,
    areAudioPairsChanged,
    areTracksChanged,
    warningBorderColor,
    currentBaselineEntry,
    overlay,
    setTargetAudioPairIndex,
    setKeySelectAudioFileBrowser,
    setSelectAudioModalOpen,
    AudioLibraryPathInputComponent,
    fileTrackSeconds,
    fileLengthSeconds,
}) => {
    const { t } = useTranslation();
    // as saved: by position, without trailing empty rows
    const trackNames = toTrackArray((Form.useWatch("tracks", form) || []).map((row) => row?.track));
    const fileTrackCount = fileTrackSeconds?.length ?? 0;
    const trackSensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
    const fileTrackDurations = toTrackDurations(fileTrackSeconds ?? [], fileLengthSeconds);
    const trackCountMismatch =
        fileTrackCount > 0 && trackNames.length > 0 && trackNames.length !== fileTrackCount;
    const collapseItems = [
        {
            key: "media",
            label: t("tonies.customEditor.sections.media"),
            children: (
                <Row gutter={[12, 0]}>
                    <Col span={24}>
                        <Form.Item label={t("tonies.addNewCustomTonieModal.pic")} name="pic">
                            <Input
                                disabled={disablePerFieldInMultiSelect.pic}
                                list="custom-image-options"
                                style={changedInputStyle(isFieldChanged("pic"))}
                                onFocus={runCollectImagePathsWhenNeeded}
                            />
                        </Form.Item>
                        <datalist id="custom-image-options">
                            {imagePathOptions.map((path) => (
                                <option key={path} value={path} />
                            ))}
                        </datalist>
                        <Space style={{ marginBottom: 12 }}>
                            <Button
                                disabled={disablePerFieldInMultiSelect.pic}
                                onClick={() => setImageManagerOpen(true)}
                            >
                                {t("tonies.imageManager.titleSelect")}
                            </Button>
                            <Button
                                icon={<EyeOutlined />}
                                onClick={() => {
                                    const pic = form.getFieldValue("pic");
                                    if (!pic) return;
                                    setPreviewUrl(toPreviewableImageUrl(pic));
                                    setPreviewOpen(true);
                                }}
                                disabled={!selectedPic}
                            />
                        </Space>
                    </Col>
                </Row>
            ),
        },
        {
            key: "metadata",
            label: t("tonies.customEditor.sections.metadata"),
            children: (
                <>
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={8}>
                            <Form.Item label={t("tonies.addNewCustomTonieModal.no")} name="no">
                                <Input
                                    disabled={disablePerFieldInMultiSelect.no}
                                    style={changedInputStyle(isFieldChanged("no"))}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={16}>
                            <Form.Item
                                label={t("tonies.addNewCustomTonieModal.formfieldTitle")}
                                name="title"
                            >
                                <Input
                                    disabled={disablePerFieldInMultiSelect.title}
                                    style={changedInputStyle(isFieldChanged("title"))}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={[12, 0]}>
                        <Col xs={24} md={8}>
                            <Form.Item
                                label={t("tonies.addNewCustomTonieModal.release")}
                                name="release"
                                rules={[
                                    {
                                        validator: (_, value) => {
                                            const asString =
                                                value === undefined || value === null
                                                    ? ""
                                                    : String(value).trim();
                                            if (asString.length === 0 || /^[0-9]+$/.test(asString))
                                                return Promise.resolve();
                                            return Promise.reject(
                                                new Error(
                                                    t("tonies.customEditor.errors.releaseNumeric"),
                                                ),
                                            );
                                        },
                                    },
                                ]}
                            >
                                <Input
                                    disabled={disablePerFieldInMultiSelect.release}
                                    style={changedInputStyle(isFieldChanged("release"))}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                            <Form.Item
                                label={t("tonies.addNewCustomTonieModal.language")}
                                name="language"
                                rules={[
                                    {
                                        validator: (_, value) => {
                                            const candidate = String(value ?? "").trim();
                                            if (candidate.length === 0 || toLanguageCode(candidate))
                                                return Promise.resolve();
                                            return Promise.reject(
                                                new Error(
                                                    t(
                                                        "tonies.customEditor.errors.invalidLanguageCode",
                                                        { example: "de-de, en-us" },
                                                    ),
                                                ),
                                            );
                                        },
                                    },
                                ]}
                            >
                                <AutoComplete
                                    disabled={disablePerFieldInMultiSelect.language}
                                    style={changedInputStyle(isFieldChanged("language"))}
                                    options={languageOptions.map((code) => ({ value: code }))}
                                    filterOption={(inputValue, option) =>
                                        (option?.value ?? "")
                                            .toLowerCase()
                                            .includes(inputValue.toLowerCase())
                                    }
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                            <Form.Item
                                label={t("tonies.addNewCustomTonieModal.category")}
                                name="category"
                            >
                                <AutoComplete
                                    disabled={disablePerFieldInMultiSelect.category}
                                    style={changedInputStyle(isFieldChanged("category"))}
                                    options={categoryOptions.map((value) => ({ value }))}
                                    filterOption={(inputValue, option) =>
                                        (option?.value ?? "")
                                            .toLowerCase()
                                            .includes(inputValue.toLowerCase())
                                    }
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                </>
            ),
        },
        {
            key: "audio",
            label: t("tonies.customEditor.sections.audio"),
            children: (
                <Form.List name="audioPairs">
                    {(fields, { remove }) => (
                        <div
                            style={{
                                border: areAudioPairsChanged
                                    ? `1px solid ${warningBorderColor}`
                                    : "1px solid transparent",
                                borderRadius: 8,
                                padding: areAudioPairsChanged ? 8 : 0,
                                marginBottom: 8,
                            }}
                        >
                            <Alert
                                type="info"
                                showIcon
                                style={{ marginBottom: 12 }}
                                title={t("tonies.customEditor.coinHint.title")}
                                description={t("tonies.customEditor.coinHint.description")}
                            />
                            {fields.map(({ key, name, ...restField }, idx) => {
                                const baselineAudioId = String(
                                    currentBaselineEntry?.audio_id?.[idx] ?? "",
                                );
                                const baselineHash = String(
                                    currentBaselineEntry?.hash?.[idx] ?? "",
                                );
                                return (
                                    <Row key={key} gutter={[12, 0]} style={{ marginTop: 8 }}>
                                        <Col xs={24} md={10}>
                                            <Form.Item
                                                label={
                                                    idx === 0
                                                        ? t(
                                                              "tonies.customEditor.audio.libraryLabel",
                                                              {
                                                                  library:
                                                                      t("tonies.library.title"),
                                                              },
                                                          )
                                                        : ""
                                                }
                                                shouldUpdate={(prev, next) =>
                                                    prev?.audioPairs?.[name] !==
                                                    next?.audioPairs?.[name]
                                                }
                                            >
                                                {() => {
                                                    const audioId = String(
                                                        form.getFieldValue([
                                                            "audioPairs",
                                                            name,
                                                            "audio_id",
                                                        ]) ?? "",
                                                    ).trim();
                                                    const hashValue = String(
                                                        form.getFieldValue([
                                                            "audioPairs",
                                                            name,
                                                            "hash",
                                                        ]) ?? "",
                                                    ).trim();
                                                    const pathValue =
                                                        form.getFieldValue([
                                                            "audioPairs",
                                                            name,
                                                            "path",
                                                        ]) || "";
                                                    const isUnchanged =
                                                        audioId === baselineAudioId &&
                                                        hashValue === baselineHash;
                                                    return (
                                                        <AudioLibraryPathInputComponent
                                                            audioId={audioId}
                                                            hash={hashValue}
                                                            storedPath={pathValue}
                                                            overlay={overlay}
                                                            placeholder={t(
                                                                "tonies.customEditor.audio.placeholder",
                                                                {
                                                                    library:
                                                                        t("tonies.library.title"),
                                                                },
                                                            )}
                                                            disabled={
                                                                disablePerFieldInMultiSelect.audioPairs
                                                            }
                                                            changedInputStyle={changedInputStyle}
                                                            areAudioPairsChanged={
                                                                areAudioPairsChanged
                                                            }
                                                            isUnchanged={isUnchanged}
                                                            onClear={() => {
                                                                form.setFieldValue(
                                                                    [
                                                                        "audioPairs",
                                                                        name,
                                                                        "audio_id",
                                                                    ],
                                                                    "",
                                                                );
                                                                form.setFieldValue(
                                                                    ["audioPairs", name, "hash"],
                                                                    "",
                                                                );
                                                                form.setFieldValue(
                                                                    ["audioPairs", name, "path"],
                                                                    "",
                                                                );
                                                            }}
                                                            onUndo={() => {
                                                                form.setFieldValue(
                                                                    [
                                                                        "audioPairs",
                                                                        name,
                                                                        "audio_id",
                                                                    ],
                                                                    baselineAudioId,
                                                                );
                                                                form.setFieldValue(
                                                                    ["audioPairs", name, "hash"],
                                                                    baselineHash,
                                                                );
                                                                form.setFieldValue(
                                                                    ["audioPairs", name, "path"],
                                                                    "",
                                                                );
                                                            }}
                                                            onBrowse={() => {
                                                                setTargetAudioPairIndex(name);
                                                                setKeySelectAudioFileBrowser(
                                                                    (k) => k + 1,
                                                                );
                                                                setSelectAudioModalOpen(true);
                                                            }}
                                                        />
                                                    );
                                                }}
                                            </Form.Item>
                                        </Col>
                                        <Col xs={24} md={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, "audio_id"]}
                                                label={
                                                    idx === 0
                                                        ? t("tonies.addNewCustomTonieModal.audioId")
                                                        : ""
                                                }
                                            >
                                                <Input
                                                    disabled={
                                                        disablePerFieldInMultiSelect.audioPairs
                                                    }
                                                    placeholder="audio_id"
                                                    style={changedInputStyle(areAudioPairsChanged)}
                                                />
                                            </Form.Item>
                                        </Col>
                                        <Col xs={24} md={fields.length > 1 ? 6 : 8}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, "hash"]}
                                                label={
                                                    idx === 0
                                                        ? t("tonies.addNewCustomTonieModal.hash")
                                                        : ""
                                                }
                                            >
                                                <Input
                                                    disabled={
                                                        disablePerFieldInMultiSelect.audioPairs
                                                    }
                                                    placeholder="hash"
                                                    style={changedInputStyle(areAudioPairsChanged)}
                                                />
                                            </Form.Item>
                                        </Col>
                                        {fields.length > 1 && (
                                            <Col xs={24} md={2}>
                                                <Form.Item label={idx === 0 ? " " : ""}>
                                                    <Button
                                                        disabled={
                                                            disablePerFieldInMultiSelect.audioPairs
                                                        }
                                                        onClick={() => remove(name)}
                                                    >
                                                        -
                                                    </Button>
                                                </Form.Item>
                                            </Col>
                                        )}
                                    </Row>
                                );
                            })}
                        </div>
                    )}
                </Form.List>
            ),
        },
        {
            key: "tracks",
            label: t("tonies.customEditor.sections.tracks"),
            children: (
                <Form.List name="tracks">
                    {(fields, { add, remove, move }) => (
                        <div
                            style={{
                                border: areTracksChanged
                                    ? `1px solid ${warningBorderColor}`
                                    : "1px solid transparent",
                                borderRadius: 8,
                                padding: areTracksChanged ? 8 : 0,
                                marginBottom: 8,
                            }}
                        >
                            {trackCountMismatch && (
                                <Alert
                                    type={trackNames.length > fileTrackCount ? "info" : "warning"}
                                    showIcon
                                    style={{ marginBottom: 12 }}
                                    title={
                                        trackNames.length > fileTrackCount
                                            ? t("tonies.customEditor.tracks.moreNamesTitle", {
                                                  tracks: fileTrackCount,
                                              })
                                            : t("tonies.customEditor.tracks.fewerNamesTitle", {
                                                  tracks: fileTrackCount,
                                              })
                                    }
                                    description={
                                        trackNames.length > fileTrackCount
                                            ? t("tonies.customEditor.tracks.moreNamesDescription")
                                            : t(
                                                  "tonies.customEditor.tracks.fewerNamesDescription",
                                                  {
                                                      tracks: fileTrackCount,
                                                  },
                                              )
                                    }
                                />
                            )}
                            {fields.length > 0 && (
                                <div>{t("tonies.addNewCustomTonieModal.track")}</div>
                            )}
                            <DndContext
                                sensors={trackSensors}
                                collisionDetection={closestCenter}
                                onDragEnd={({ active, over }) => {
                                    const from = fields.findIndex(
                                        (f) => trackRowId(f.key) === active.id,
                                    );
                                    const to = fields.findIndex(
                                        (f) => trackRowId(f.key) === over?.id,
                                    );
                                    if (from >= 0 && to >= 0 && from !== to) move(from, to);
                                }}
                            >
                                <SortableContext
                                    items={fields.map((f) => trackRowId(f.key))}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {fields.map(({ key, name, ...restField }, idx) => (
                                        <React.Fragment key={key}>
                                            {fileTrackCount > 0 && idx === fileTrackCount && (
                                                <Typography.Text type="secondary">
                                                    {t("tonies.customEditor.tracks.notInFile")}
                                                </Typography.Text>
                                            )}
                                            <SortableTrackRow
                                                id={trackRowId(key)}
                                                disabled={disablePerFieldInMultiSelect.tracks}
                                                onRemove={() => remove(name)}
                                            >
                                                <Form.Item {...restField} name={[name, "track"]}>
                                                    <Input
                                                        disabled={
                                                            disablePerFieldInMultiSelect.tracks
                                                        }
                                                        style={changedInputStyle(areTracksChanged)}
                                                        prefix={
                                                            idx < fileTrackCount ? (
                                                                <Typography.Text type="secondary">
                                                                    {fileTrackDurations[idx] !==
                                                                    undefined
                                                                        ? `${idx + 1} · ${formatTrackTime(fileTrackDurations[idx]!)}`
                                                                        : idx + 1}
                                                                </Typography.Text>
                                                            ) : undefined
                                                        }
                                                    />
                                                </Form.Item>
                                            </SortableTrackRow>
                                        </React.Fragment>
                                    ))}
                                </SortableContext>
                            </DndContext>
                            <Button
                                disabled={disablePerFieldInMultiSelect.tracks}
                                type="dashed"
                                onClick={() => add({ track: "" })}
                                block
                            >
                                {t("tonies.addNewCustomTonieModal.addTrack")}
                            </Button>
                        </div>
                    )}
                </Form.List>
            ),
        },
    ];

    return (
        <Form<FormValues>
            form={form}
            layout="vertical"
            style={{ marginTop: 12 }}
            disabled={selectedIsDeleted}
        >
            <Row gutter={[12, 0]}>
                <Col xs={24} md={8}>
                    <Form.Item
                        label={t("tonies.addNewCustomTonieModal.model")}
                        name="model"
                        rules={[
                            {
                                required: true,
                                message: t("tonies.addNewCustomTonieModal.modelRequired"),
                            },
                        ]}
                    >
                        <Input
                            disabled={disablePerFieldInMultiSelect.model}
                            style={changedInputStyle(isFieldChanged("model"))}
                        />
                    </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                    <Form.Item
                        label={t("tonies.addNewCustomTonieModal.series")}
                        name="series"
                        rules={[
                            {
                                required: true,
                                message: t("tonies.addNewCustomTonieModal.seriesRequired"),
                            },
                        ]}
                    >
                        <Input
                            disabled={disablePerFieldInMultiSelect.series}
                            style={changedInputStyle(isFieldChanged("series"))}
                        />
                    </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                    <Form.Item label={t("tonies.addNewCustomTonieModal.episode")} name="episodes">
                        <Input
                            disabled={disablePerFieldInMultiSelect.episodes}
                            style={changedInputStyle(isFieldChanged("episodes"))}
                        />
                    </Form.Item>
                </Col>
            </Row>
            <Collapse
                defaultActiveKey={["media"]}
                size="small"
                style={{ marginBottom: 8 }}
                items={collapseItems}
            />
        </Form>
    );
};
