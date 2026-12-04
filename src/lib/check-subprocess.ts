import {spawn} from 'node:child_process';

export type CheckOutput = Pick<Console, 'log' | 'warn' | 'error'>;
export type CheckMessage = {method: keyof CheckOutput; args: unknown[]};

export function runNodeCheck(cwd: string, args: string[], output: CheckOutput,
    options: {orderedDiagnostics?: boolean} = {}): Promise<boolean> {
    return new Promise((done, reject) => {
        const child = spawn(process.execPath, args, {
            cwd,
            stdio: options.orderedDiagnostics ? ['ignore', 'pipe', 'pipe', 'ipc'] : ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout?.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
        child.stderr?.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
        if (options.orderedDiagnostics) {
            // A single channel preserves diagnostic order and severity across stdout and stderr.
            child.on('message', ({method, args}: CheckMessage) => output[method](...args));
        }
        child.once('error', reject);
        child.once('close', (code, signal) => {
            if (stdout) output.log(stdout.trimEnd());
            if (stderr) output.error(stderr.trimEnd());
            if (signal) output.error(`Check process was terminated by ${signal}.`);
            done(code === 0);
        });
    });
}
