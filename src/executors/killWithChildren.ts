import { execSync } from "child_process"

/**
 * Kills a process together with all of its child processes.
 * Never throws: if the process is already gone, there is nothing left to do.
 */
export default (pid: number | undefined) => {
    if (pid === undefined) return;

    try {
        if (process.platform === "win32") {
            // /T kills the whole process tree (e.g. a launcher that spawns the real interpreter), /F forces it.
            execSync(`taskkill /pid ${pid} /T /F`, { stdio: "ignore" });
        } else {
            try {
                execSync(`pkill -P ${pid}`);
            } catch (err) {
                // An error code of 1 signifies that no children were found to kill.
                if (err.status !== 1) throw err;
            }
            process.kill(pid);
        }
    } catch (err) {
        // The process most likely exited already (taskkill: "not found", ESRCH, ...).
        console.debug("killWithChildren:", err?.message ?? err);
    }
}
