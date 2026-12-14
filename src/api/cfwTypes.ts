// what the teddyCloud /api/cfw/... endpoints send and take, as far as the UI uses it

/** the last battery report of the box */
export interface CfwBattery {
    mv: number;
    station: boolean;
    low: boolean;
    critical: boolean;
    time: number;
    /** charge from the voltage, 0-100; missing on the charger */
    percent?: number;
    /** playing time left at the volume of the report, once the box's capacity is learned */
    remainingMin?: number;
}

export type CfwChannel = "none" | "release" | "beta" | "alpha";

/** box generation of an image or a box; servers without the ESP32 support report none (cc3200) */
export type CfwPlatform = "cc3200" | "esp32";

export interface CfwBox {
    id: string;
    commonName: string;
    boxName: string;
    isCfw: boolean;
    platform?: CfwPlatform;
    /** build delivered to the original firmware of an ESP32 box (first installation), 0: none */
    esp32Delivered?: number;
    /** the value of its setup page the box reported last for item 7, 0: none yet */
    pageVersion?: number;
    version: number;
    capabilities: number;
    updateResult: number;
    rolledBackBuild: number;
    /** why it counts as rolled back: box (the bootloader went back after a failed trial start),
     * left (it ran, then an older build started again), attempts (offered several times, never ran) */
    rolledBackReason?: "" | "box" | "left" | "attempts";
    /** when, in seconds since 1970; 0: unknown */
    rolledBackTime?: number;
    helloValid: boolean;
    online: boolean;
    /** cfw.show_battery of the box; servers without the battery report send none */
    showBattery?: boolean;
    battery?: CfwBattery;
    settings: { enabled: boolean; remoteControl: boolean };
    update: {
        enabled: boolean;
        channel: CfwChannel;
        mode: "manual" | "automatic";
        target: number;
        next: number;
    };
}

/** null: not set (the box behaves as without the setting) */
export interface CfwProfile {
    resume: boolean | null;
    shuffle: boolean | null;
    sleepMinutes: number | null;
    speakerLimit: number | null;
    headphoneLimit: number | null;
    ledLevel: number | null;
    slapLock: boolean | null;
    tiltLock: boolean | null;
    volumeLock: boolean | null;
    /** continues on every box where it stopped on another one; implies resume */
    globalResume: boolean | null;
}

/** a position of a figure as a box reported it (global resume) */
export interface CfwPosition {
    box: string;
    /** the server's revision the position started from */
    base: number;
    /** seconds heard since base */
    listened: number;
    audioId: number;
    /** the next block (4096 bytes) to read */
    position: number;
    time: number;
}

export interface CfwResume {
    global: boolean;
    revision: number;
    last: CfwPosition;
    current?: CfwPosition;
    conflict: boolean;
    branches: CfwPosition[];
    onBox: string;
}

export interface CfwAction {
    action: number;
    mode: number;
    value: number;
}

export interface CfwEvent {
    tones: boolean;
    /** global scope: the box settings hold only until the box switches off */
    temporary?: boolean;
    actions: CfwAction[];
}

export interface CfwTag {
    ruid: string;
    kind: "none" | "profile" | "event";
    origin?: "box" | "server" | "tool" | "unknown";
    timestamp?: number;
    /** the positions the boxes reported for it */
    resume?: CfwResume;
    profile?: CfwProfile;
    event?: CfwEvent;
}

export interface CfwStatus {
    helloValid?: boolean;
    online?: boolean;
    capabilities?: number;
    remote?: boolean;
    queued?: number;
    status?: {
        state: "idle" | "idleWithFigure" | "playing" | "paused" | "preparing" | "unknown";
        ruid: string;
        audioId: number;
        chapter: number;
        position: number;
        volume: number;
        limit: number;
        headphones: boolean;
        batteryMv: number;
        charging: boolean;
        locks: { slap: boolean; tilt: boolean; volume: boolean };
        time: number;
        /** started by the remote control, not by a figure on the box */
        remotePlay?: boolean;
        /** the library file a virtual tonie plays */
        file?: string;
    };
    lastResult?: { command: number; result: number; time: number };
}

export interface CfwImage {
    build: number;
    version: string;
    revision: string;
    buildDate: string;
    channel: CfwChannel;
    source: string;
    githubTag: string;
    notes: string;
    added: number;
    size: number;
    platform?: CfwPlatform;
    /** the original firmware of the ESP32 box, for the return */
    original?: boolean;
    /** what teddyCloud patched in an original image */
    patches?: string;
    /** the setup page that came with the image in its release package, 0: none */
    page?: number;
    /** the page differs from the one of the next older image of the platform */
    pageNew?: boolean;
    /** the page's version: its cfw-page-version meta, else the image's version */
    pageLabel?: string;
    /** the firmware the page needs at least (its cfw-page-requires), "" when it names none */
    pageRequires?: string;
    /** the release package is kept with this CC3200 image (preloader, card tree) */
    package?: boolean;
}

/** teddyCloud's patches of an original ESP32 image on upload; empty or 0: none */
export interface CfwEsp32Patch {
    hostname?: string;
    hostnameOld?: string;
    port?: number;
}

export interface CfwGithubRelease {
    tag: string;
    name: string;
    published: string;
    channel: CfwChannel;
    hasImage: boolean;
    downloaded: boolean;
}

/** a setup page: its value for item 7 (0: none) and version */
export interface CfwPage {
    page: number;
    label: string;
    /** the firmware the page needs at least (its cfw-page-requires), "" when it names none */
    requires?: string;
}

export interface CfwFirmwareResponse {
    images: CfwImage[];
    /** the page for images without one of their own */
    defaultPage?: CfwPage;
    github: {
        repo: string;
        autoDownload: number;
        lastCheck: number;
        message: string;
        releases: CfwGithubRelease[];
    };
}

export interface CfwResult {
    ok: boolean;
    message: string;
}
