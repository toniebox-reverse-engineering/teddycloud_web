import { cfwApi, CfwResult } from "../../api/cfwApi";

/** why the content was not placed: a figure is on the box, the box did not stop in time, or it
 *  refused to play */
export type PlaceOnBoxResult =
    CfwResult | { ok: false; reason: "figureOnBox" | "notStopped" | "playRefused" };

/** the remote command number of play in the box's command results */
const PLAY_COMMAND = 71;

/** plays a tonie or a library file (a virtual tonie of the server) on the box; what the remote
 *  control plays is stopped first, a figure on the box is not taken off */
export const placeOnBox = async (
    boxId: string,
    what: { ruid: string } | { file: string },
): Promise<PlaceOnBoxResult> => {
    const state = async () => (await cfwApi.status(boxId)).status;
    const before = await cfwApi.status(boxId);
    const now = before.status;
    if (now && (now.state === "idleWithFigure" || (now.state !== "idle" && !now.remotePlay)))
        return { ok: false, reason: "figureOnBox" };
    if (now && now.state !== "idle") {
        const stopped = await cfwApi.remote(boxId, "stop");
        if (!stopped.ok) return stopped;
        for (let i = 0; (await state())?.state !== "idle"; i++) {
            if (i === 16) return { ok: false, reason: "notStopped" };
            await new Promise((done) => window.setTimeout(done, 500));
        }
    }
    const sent = await cfwApi.remote(boxId, "play", what);
    if (!sent.ok) return sent;
    // the box answers the play command within a few seconds; a refusal would otherwise go unseen
    const was = before.lastResult;
    for (let i = 0; i < 10; i++) {
        await new Promise((done) => window.setTimeout(done, 500));
        const last = (await cfwApi.status(boxId)).lastResult;
        if (last?.command !== PLAY_COMMAND) continue;
        if (was?.command === PLAY_COMMAND && was.time === last.time && was.result === last.result)
            continue;
        return last.result === 0 ? sent : { ok: false, reason: "playRefused" };
    }
    return sent;
};
