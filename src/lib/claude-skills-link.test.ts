import {
    existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
    CLAUDE_SKILLS, SKILLS_SOURCE, createDirectoryLink, linkClaudeSkills, observeLink, planSkillsLink
} from './claude-skills-link.ts';

vi.mock('node:fs', async importOriginal => {
    const actual = await importOriginal<typeof import('node:fs')>();
    return {...actual, default: actual, symlinkSync: vi.fn(actual.symlinkSync)};
});

// A junction on Windows and a directory symlink elsewhere: both need no extra rights.
const linkType = process.platform === 'win32' ? 'junction' : 'dir';
let root: string;

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'claude-skills-link-'));
});

afterEach(() => {
    vi.mocked(symlinkSync).mockClear();
    rmSync(root, {recursive: true, force: true});
});

function writeSkill(base: string, name: string): void {
    mkdirSync(join(base, name), {recursive: true});
    writeFileSync(join(base, name, 'SKILL.md'), `---\nname: ${name}\n---\n`);
}

describe('planSkillsLink', () => {
    it.each([
        ['no source', undefined, {kind: 'missing'}, 'no-source'],
        ['no link yet', '/s', {kind: 'missing'}, 'create'],
        ['a link to the source', '/s', {kind: 'link', target: '/s'}, 'none'],
        ['a link elsewhere', '/s', {kind: 'link', target: '/elsewhere'}, 'replace'],
        ['a dangling link', '/s', {kind: 'link'}, 'replace'],
        ['a real directory or file', '/s', {kind: 'other'}, 'blocked'],
    ] as const)('plans %s', (_case, source, state, action) => {
        expect(planSkillsLink(source, state)).toBe(action);
    });
});

describe('observeLink', () => {
    it('reports a missing path, a real directory and a file', () => {
        mkdirSync(join(root, 'dir'));
        writeFileSync(join(root, 'file'), '');
        expect(observeLink(join(root, 'absent'))).toEqual({kind: 'missing'});
        expect(observeLink(join(root, 'dir'))).toEqual({kind: 'other'});
        expect(observeLink(join(root, 'file'))).toEqual({kind: 'other'});
    });

    it('resolves a link to its real target and leaves a dangling link without one', () => {
        mkdirSync(join(root, 'target'));
        symlinkSync(join(root, 'target'), join(root, 'link'), linkType);
        expect(observeLink(join(root, 'link'))).toEqual({kind: 'link', target: realpathSync(join(root, 'target'))});
        rmSync(join(root, 'target'), {recursive: true});
        expect(observeLink(join(root, 'link'))).toEqual({kind: 'link'});
    });
});

describe('createDirectoryLink', () => {
    it('makes a junction with an absolute target on Windows', () => {
        vi.mocked(symlinkSync).mockImplementationOnce(() => undefined);
        createDirectoryLink(join(root, '.agents', 'skills'), join(root, '.claude', 'skills'), 'win32');
        expect(symlinkSync).toHaveBeenCalledWith(join(root, '.agents', 'skills'), join(root, '.claude', 'skills'), 'junction');
        expect(existsSync(join(root, '.claude'))).toBe(true);
    });

    it('makes a relative directory symlink on other platforms', () => {
        vi.mocked(symlinkSync).mockImplementationOnce(() => undefined);
        createDirectoryLink(join(root, '.agents', 'skills'), join(root, '.claude', 'skills'), 'linux');
        expect(symlinkSync).toHaveBeenCalledWith(join('..', '.agents', 'skills'), join(root, '.claude', 'skills'), 'dir');
    });
});

describe('linkClaudeSkills', () => {
    it('links the skills, then does nothing on later runs', () => {
        writeSkill(join(root, SKILLS_SOURCE), 'fix-spec');
        const first = linkClaudeSkills(root);
        expect(first.action).toBe('create');
        expect(first.message).toContain('/reload-skills');
        expect(lstatSync(join(root, CLAUDE_SKILLS)).isSymbolicLink()).toBe(true);
        expect(readdirSync(join(root, CLAUDE_SKILLS))).toEqual(['fix-spec']);

        expect(linkClaudeSkills(root)).toEqual({action: 'none', message: undefined});
    });

    it('shows a skill added to the source through the link', () => {
        writeSkill(join(root, SKILLS_SOURCE), 'fix-spec');
        linkClaudeSkills(root);
        writeSkill(join(root, SKILLS_SOURCE), 'review-view');
        expect(readdirSync(join(root, CLAUDE_SKILLS)).sort()).toEqual(['fix-spec', 'review-view']);
    });

    it('replaces a link that points elsewhere without touching its old target', () => {
        writeSkill(join(root, SKILLS_SOURCE), 'fix-spec');
        writeSkill(join(root, 'elsewhere'), 'stale');
        mkdirSync(join(root, '.claude'));
        symlinkSync(join(root, 'elsewhere'), join(root, CLAUDE_SKILLS), linkType);

        expect(linkClaudeSkills(root).action).toBe('replace');
        expect(readdirSync(join(root, CLAUDE_SKILLS))).toEqual(['fix-spec']);
        expect(readdirSync(join(root, 'elsewhere'))).toEqual(['stale']);
    });

    it('leaves a real skills directory alone and explains why', () => {
        writeSkill(join(root, SKILLS_SOURCE), 'fix-spec');
        writeSkill(join(root, CLAUDE_SKILLS), 'own-skill');
        const result = linkClaudeSkills(root);
        expect(result.action).toBe('blocked');
        expect(result.message).toContain('not linked');
        expect(lstatSync(join(root, CLAUDE_SKILLS)).isSymbolicLink()).toBe(false);
        expect(readdirSync(join(root, CLAUDE_SKILLS))).toEqual(['own-skill']);
    });

    it('creates nothing when the skills source is missing', () => {
        const result = linkClaudeSkills(root);
        expect(result.action).toBe('no-source');
        expect(result.message).toContain('does not exist');
        expect(existsSync(join(root, '.claude'))).toBe(false);
    });
});
