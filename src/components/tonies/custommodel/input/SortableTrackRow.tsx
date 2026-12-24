import React, { useEffect } from "react";
import { Button } from "antd";
import { HolderOutlined } from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslation } from "react-i18next";

interface SortableTrackRowProps {
    id: string;
    disabled: boolean;
    onRemove: () => void;
    children: React.ReactNode;
}

/** A row of the track list. Only the handle drags it, the name stays selectable. */
export const SortableTrackRow: React.FC<SortableTrackRowProps> = ({
    id,
    disabled,
    onRemove,
    children,
}) => {
    const { t } = useTranslation();
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id, disabled });

    // Escape cancels the drag (dnd-kit listens on the document). Without this it also gets to the window, where the
    // modal closes and drops the changes.
    useEffect(() => {
        if (!isDragging) return;
        const keepFromModal = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            document.addEventListener("keydown", (e) => e.stopPropagation(), { once: true });
        };
        document.addEventListener("keydown", keepFromModal, true);
        return () => document.removeEventListener("keydown", keepFromModal, true);
    }, [isDragging]);

    return (
        <div
            ref={setNodeRef}
            style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
                marginTop: 8,
                transform: CSS.Translate.toString(transform),
                transition,
                position: "relative",
                zIndex: isDragging ? 1 : undefined,
                opacity: isDragging ? 0.85 : 1,
            }}
        >
            <Button
                {...attributes}
                {...listeners}
                ref={setActivatorNodeRef}
                type="text"
                icon={<HolderOutlined />}
                disabled={disabled}
                title={t("tonies.customEditor.tracks.move")}
                aria-label={t("tonies.customEditor.tracks.move")}
                // without this a touch scrolls the page instead of dragging
                style={{ touchAction: "none", cursor: disabled ? undefined : "move" }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
            <Button disabled={disabled} onClick={onRemove}>
                -
            </Button>
        </div>
    );
};
