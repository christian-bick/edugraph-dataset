import {existsSync, renameSync} from 'node:fs';

// Windows-backed mounts can briefly deny rename even inside the Linux renderer.
// Keep publication atomic: retry the same rename, never copy into its final name.
const renameRetryDelays = [100, 200, 400, 800] as const;
const renameWaitState = new Int32Array(new SharedArrayBuffer(4));
export function renameWithRetry(source: string, destination: string): void {
    for (let attempt = 0; ; attempt++) {
        try {
            renameSync(source, destination);
            return;
        } catch (error) {
            const code = (error as NodeJS.ErrnoException).code;
            if (!['EACCES', 'EPERM', 'EBUSY'].includes(code ?? '')
                || attempt >= renameRetryDelays.length || existsSync(destination)) throw error;
            Atomics.wait(renameWaitState, 0, 0, renameRetryDelays[attempt]);
        }
    }
}
