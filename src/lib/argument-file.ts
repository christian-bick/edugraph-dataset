import {randomUUID} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

/**
 * Windows limits a process command line to 32,767 UTF-16 units. The budget leaves
 * room for the executable path, quoting and the launcher that reads an argument file.
 */
export const COMMAND_LINE_BUDGET = 24_000;

/** Upper bound of the command line Windows builds: every argument quoted and space-separated. */
export function commandLineLength(argv: readonly string[]): number {
    return argv.reduce((length, arg) => length + arg.length + 3, 0);
}

export const fitsCommandLine = (argv: readonly string[], budget = COMMAND_LINE_BUDGET): boolean =>
    commandLineLength(argv) <= budget;

/** Write a Node module and its arguments as JSON; the file name is unique per call. */
export function writeArgumentFile(directory: string, argv: readonly string[]): string {
    if (argv.length === 0) throw new Error('An argument file needs a module path.');
    mkdirSync(directory, {recursive: true});
    const path = resolve(directory, `argv-${process.pid}-${randomUUID()}.json`);
    writeFileSync(path, JSON.stringify(argv), {flag: 'wx'});
    return path;
}

/** Read the module path and arguments written by `writeArgumentFile`, rejecting any other shape. */
export function readArgumentFile(path: string): [string, ...string[]] {
    const argv: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(argv) || argv.length === 0 || !argv.every(arg => typeof arg === 'string') || !argv[0]) {
        throw new Error(`Invalid argument file ${path}: expected a JSON array of a module path and its string arguments.`);
    }
    return argv as [string, ...string[]];
}
