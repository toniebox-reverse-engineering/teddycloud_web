export type TonieInfo = {
    series: string;
    episode: string;
    language: string;
    model: string;
    picture: string;
    tracks: string[];
};

export type TonieCardProps = {
    uid: string;
    ruid: string;
    type: string;
    valid: boolean;
    exists: boolean;
    claimed: boolean;
    hide: boolean;
    live: boolean;
    nocloud: boolean;
    hasCloudAuth: boolean;
    /** missing on a TeddyCloud older than the web UI */
    isOriginalTonie?: boolean;
    source: string;
    audioUrl: string;
    downloadTriggerUrl: string;
    redownloadUrl?: string;
    corrupt?: boolean;
    tonieInfo: TonieInfo;
    sourceInfo: TonieInfo;
    trackSeconds: number[];
    lengthSeconds?: number;
    marked?: boolean;
    onToggleMark?: (ruid: string) => void;
};

export type TagTonieCard = {
    tagInfo: TonieCardProps;
};

export type TagTonieCardsList = {
    tags: TonieCardProps[];
};
