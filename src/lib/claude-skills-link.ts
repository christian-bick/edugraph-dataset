/**
 * Claude Code discovers project skills only in `.claude/skills`, while the repository keeps
 * them in `.agents/skills`, where Codex and Antigravity look. A Claude `SessionStart` hook
 * links the first path to the second so that `.agents/skills` stays the only copy.
 *
 * The link is a junction on Windows, which needs neither administrator rights nor Developer
 * Mode, and a relative directory symlink elsewhere. Only a link is ever replaced: a real
 * directory or file at `.claude/skills` is reported and left alone.
 */
import {existsSync, lstatSync, mkdirSync, realpathSync, rmSync, symlinkSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';

export const SKILLS_SOURCE = '.agents/skills';
export const CLAUDE_SKILLS = '.claude/skills';

export type LinkState =
    | {kind: 'missing'}
    | {kind: 'link'; target?: string}
    | {kind: 'other'};

export type LinkAction = 'none' | 'create' | 'replace' | 'blocked' | 'no-source';

export type LinkResult = {action: LinkAction; message?: string};

/** Describe what is at `path` without following it; a link's target is undefined when it dangles. */
export function observeLink(path: string): LinkState {
    let stats;
    try {
        stats = lstatSync(path);
    } catch {
        return {kind: 'missing'};
    }
    if (!stats.isSymbolicLink()) return {kind: 'other'};
    try {
        return {kind: 'link', target: realpathSync(path)};
    } catch {
        return {kind: 'link'};
    }
}

/** Decide the action for a link state, given the real path of the skills source, if it exists. */
export function planSkillsLink(source: string | undefined, state: LinkState): LinkAction {
    if (source === undefined) return 'no-source';
    if (state.kind === 'missing') return 'create';
    if (state.kind === 'other') return 'blocked';
    return state.target === source ? 'none' : 'replace';
}

/** Create the link from `link` to the directory `source`, in the form the platform supports. */
export function createDirectoryLink(source: string, link: string, platform: NodeJS.Platform): void {
    mkdirSync(dirname(link), {recursive: true});
    if (platform === 'win32') symlinkSync(source, link, 'junction');
    else symlinkSync(relative(dirname(link), source), link, 'dir');
}

function describe(action: LinkAction): string | undefined {
    switch (action) {
        case 'create':
        case 'replace':
            return `Linked ${CLAUDE_SKILLS} to ${SKILLS_SOURCE}. If project skills are missing, run /reload-skills.`;
        case 'blocked':
            return `${CLAUDE_SKILLS} is a real directory or file, so it was not linked to ${SKILLS_SOURCE}. ` +
                `Move its contents to ${SKILLS_SOURCE} and delete it to use the shared skills.`;
        case 'no-source':
            return `${SKILLS_SOURCE} does not exist, so ${CLAUDE_SKILLS} was not linked.`;
        default:
            return undefined;
    }
}

/** Make `<root>/.claude/skills` a link to `<root>/.agents/skills`. Safe to run repeatedly. */
export function linkClaudeSkills(root: string, platform: NodeJS.Platform = process.platform): LinkResult {
    const sourcePath = join(root, SKILLS_SOURCE);
    const link = join(root, CLAUDE_SKILLS);
    const source = existsSync(sourcePath) ? realpathSync(sourcePath) : undefined;
    const action = planSkillsLink(source, observeLink(link));
    if (action === 'replace') rmSync(link);
    if (action === 'create' || action === 'replace') createDirectoryLink(source as string, link, platform);
    return {action, message: describe(action)};
}
