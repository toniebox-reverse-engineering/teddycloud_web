import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "antd";

import { cfwApi } from "../../../../../api/cfwApi";
import { useTeddyCloud } from "../../../../../provider/TeddyCloudProvider";
import { NotificationTypeEnum } from "../../../../../types/teddyCloudNotificationTypes";
import nwpBootloaderUrl from "./rbtl3100s.dll?url";
import { Cc3200, Cc3200Error, ReadFailure, ResetMode } from "./protocol";
import {
    bootloaderPlan,
    isPreloader,
    macOfCertificate,
    packageFiles,
    PRELOADER_PENDING,
    saveZip,
} from "./cc3200Package";
import { StepResult } from "./StatusLine";

const k = "tonieboxes.cc3200BoxFlashing.browser.";
/** errors a USB-UART adapter that does not send the break reliably runs into */
const UART_ACK_ERRORS = ["noAck", "noBreakAck", "packetTimeout"];

/** asks before leaving the page while something is written to the box */
function useBusyGuard(busy: boolean) {
    useEffect(() => {
        if (!busy) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [busy]);
}

interface Backup {
    flash: Uint8Array;
    files: Map<string, Uint8Array>;
    failed: ReadFailure[];
    mac: string;
}

/**
 * The CC3200 box on the serial port and what the browser setup did with it: backup, certificates
 * and CA, the SD bootloader's preloader. The box stays connected from the backup to the bootloader.
 */
export function useCc3200Box({
    gateway,
    reset,
    ofw,
    build,
}: {
    gateway: boolean;
    reset: ResetMode;
    ofw: boolean;
    build?: number;
}) {
    const { t } = useTranslation();
    const { addNotification } = useTeddyCloud();
    const [modal, modalContext] = Modal.useModal();
    const box = useRef<Cc3200 | null>(null);
    const [connected, setConnected] = useState(false);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [result, setResult] = useState<StepResult>(null);
    const [progress, setProgress] = useState(0);
    const [log, setLog] = useState<string[]>([]);
    const backup = useRef<Backup | null>(null);
    const [backupSaved, setBackupSaved] = useState(false);
    const [storedName, setStoredName] = useState("");
    const [failed, setFailed] = useState<ReadFailure[]>([]);
    const [mac, setMac] = useState("");
    const [certsDone, setCertsDone] = useState(false);
    const [bootloaderDone, setBootloaderDone] = useState(false);

    // the action running on the box; leaving the page closes the port only once it is done, so
    // that a write in progress is not cut off
    const running = useRef<Promise<unknown>>(Promise.resolve());

    useBusyGuard(busy);
    useEffect(
        () => () => void running.current.catch(() => undefined).then(() => box.current?.close()),
        [],
    );
    const addLog = (line: string) => setLog((l) => [...l.slice(-300), line]);
    const notify = (type: "success" | "error", text: string) =>
        addNotification(
            type === "success" ? NotificationTypeEnum.Success : NotificationTypeEnum.Error,
            t(k + "title"),
            text,
            t(k + "title"),
        );
    const confirm = (title: string, content: string, okText?: string, danger = false) =>
        modal.confirm({ title, content, okText, okButtonProps: { danger } });

    /** runs one action on the box; what it returns is shown as done, nothing (e.g. cancelled) keeps the last result */
    const run = async (what: () => Promise<string | void>) => {
        setBusy(true);
        setResult(null);
        try {
            const job = what();
            running.current = job;
            const done = await job;
            if (done) setResult({ ok: true, text: done });
        } catch (e) {
            addLog(`error: ${(e as Error).message}`);
            let message =
                e instanceof Cc3200Error
                    ? t(k + "errors." + e.key, e.values)
                    : (e as Error).message;
            if (!gateway && e instanceof Cc3200Error && UART_ACK_ERRORS.includes(e.key)) {
                message += " " + t(k + "uartAckHint");
            }
            notify("error", message);
            setResult({ ok: false, text: message });
        } finally {
            setBusy(false);
            setStatus("");
            setProgress(0);
        }
    };

    const disconnect = async () => {
        if (box.current) {
            await box.current.close();
            box.current = null;
            setConnected(false);
        }
    };

    const connectAndBackUp = () =>
        run(async () => {
            const port = await navigator.serial.requestPort();
            // maybe another box: nothing of the one before counts
            const before = backup.current;
            backup.current = null;
            setFailed([]);
            setMac("");
            setBackupSaved(false);
            setStoredName("");
            setCertsDone(false);
            setBootloaderDone(false);
            setStatus(t(k + "connecting"));
            const cc = await Cc3200.connect(port, {
                gateway,
                reset,
                log: addLog,
                askReset: async () => {
                    await confirm(t(k + "reset"), t(k + "resetAsk"));
                },
                loadNwpBootloader: async () =>
                    new Uint8Array(await (await fetch(nwpBootloaderUrl)).arrayBuffer()),
            });
            box.current = cc;
            setConnected(true);
            // closed on a failed read, so that Connect reads again
            const closeOnError = async (e: unknown): Promise<never> => {
                await disconnect();
                throw e;
            };
            setStatus(t(k + "readingFlash"));
            const flash = await cc
                .readFlash((done, total) => setProgress(done / total))
                .catch(closeOnError);
            const all = await cc
                .readAllFiles((name, i, n) => {
                    setStatus(t(k + "readingFile", { name, i: i + 1, n }));
                    setProgress((i + 1) / n);
                })
                .catch(closeOnError);
            const client = all.files.get("/cert/client.der");
            const found = client ? macOfCertificate(client) : "";
            // the same box again: its first backup still has the original bootloader, which a
            // broken write since may have moved or damaged
            backup.current =
                found && before?.mac === found
                    ? before
                    : { flash, files: all.files, failed: all.failed, mac: found };
            setFailed(backup.current.failed);
            setMac(found);
            const kb = Math.round(flash.length / 1024);
            addLog(`backup done: ${all.files.size} files, ${kb} KB, MAC ${found || "?"}`);
            // the raw flash also on the server; then the download is no longer required
            try {
                const name = await cfwApi.storeDump(`CC3200_${found || "unknown"}`, flash);
                setStoredName(name);
                setBackupSaved(true);
                addLog(`flash stored on the server: ${name}`);
            } catch (e) {
                addLog(`flash not stored on the server: ${(e as Error).message}`);
            }
            return t(k + "backupDone", { files: all.files.size, kb, mac: found || "?" });
        });

    const downloadBackup = async () => {
        const b = backup.current!;
        const entries: Record<string, Uint8Array> = { "backup.bin": b.flash };
        for (const [name, data] of b.files)
            entries[`ExtractedFromBox${name.startsWith("/") ? "" : "/"}${name}`] = data;
        await saveZip(entries, `toniebox-${mac || "cc3200"}-backup.zip`);
        setBackupSaved(true);
    };

    const certificates = () =>
        run(async () => {
            const files = backup.current!.files;
            const certs = ["ca.der", "client.der", "private.der"].map((name) => ({
                name,
                data: files.get(`/cert/${name}`),
            }));
            const missing = certs.filter((c) => !c.data).map((c) => c.name);
            if (missing.length)
                throw new Cc3200Error("certsMissing", { names: missing.join(", ") });
            await cfwApi.uploadCertsByMac(mac, certs as { name: string; data: Uint8Array }[]);
            addLog(`certificates stored for ${mac}`);
            await box.current!.writeFile("/cert/c2.der", await cfwApi.caReplacement());
            addLog("/cert/c2.der written");
            setCertsDone(true);
            notify("success", t(k + "certsDone"));
            return t(k + "certsDone");
        });

    const bootloader = () =>
        run(async () => {
            if (
                !(await confirm(
                    t(k + "bootloaderConfirm"),
                    t(k + "bootloaderConfirmText"),
                    t(k + "bootloaderRun"),
                    true,
                ))
            )
                return;
            const cc = box.current!;
            const preloader = (
                ofw
                    ? await packageFiles(await cfwApi.cc3200Bootloader(), "flash/")
                    : await packageFiles(await cfwApi.package(build!), "cc3200/flash/")
            )["sys/mcuimg.bin"];
            if (!preloader) throw new Cc3200Error("noPreloader");
            const files = backup.current!.files;
            const current = files.get("/sys/mcuimg.bin");
            const pending = await cc.exists(PRELOADER_PENDING);
            const moved =
                files.get("/sys/pre-img.bin") ??
                ((await cc.exists("/sys/pre-img.bin"))
                    ? await cc.readFile("/sys/pre-img.bin")
                    : undefined);
            const plan = bootloaderPlan(current, moved, pending, preloader);
            if (plan === "noMcuimg" || plan === "noOriginal") throw new Cc3200Error(plan);
            if (current && isPreloader(current)) addLog("HackieboxNG preloader already on the box");
            if (plan === "upToDate") {
                setBootloaderDone(true);
                return t(k + "bootloaderUpToDate");
            }
            if (plan === "move") {
                await cc.writeFile("/sys/pre-img.bin", current!);
                addLog("original bootloader moved to /sys/pre-img.bin");
            } else if (pending || !current) {
                addLog("original bootloader already in /sys/pre-img.bin");
            }
            await cc.writeFile(PRELOADER_PENDING, Uint8Array.of(0x31));
            await cc.writeFile("/sys/mcuimg.bin", preloader);
            await cc.deleteFile(PRELOADER_PENDING);
            addLog("preloader written to /sys/mcuimg.bin");
            setBootloaderDone(true);
            notify("success", t(k + "bootloaderDone"));
            return t(k + "bootloaderDone");
        });

    return {
        modalContext,
        confirm,
        connected,
        busy,
        status,
        progress,
        result,
        setResult,
        log,
        hasBackup: backup.current !== null,
        backupSaved,
        storedName,
        failed,
        mac,
        setMac,
        certsDone,
        bootloaderDone,
        connectAndBackUp,
        downloadBackup,
        certificates,
        bootloader,
        disconnect,
    };
}

export type Cc3200Box = ReturnType<typeof useCc3200Box>;
