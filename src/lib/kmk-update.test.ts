import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {readKmkSource} from './kmk-source.ts';
import {compareKmk, planKmkUpdate} from './kmk-update.ts';

const source = readKmkSource(fileURLToPath(new URL('../..', import.meta.url)));

describe('source delta and impact', () => {
    it('reports the exact unchanged revisions and stage counts', async () => {
        const report = await planKmkUpdate(source, structuredClone(source));
        expect(report.changes).toEqual([]);
        expect(report.issues).toEqual([]);
        expect(report.lines[0]).toContain(source.schemes[0].revision);
        expect(report.lines.slice(4)).toEqual(['Primary leaves: 46', 'ESA leaves: 52', 'MSA leaves: 60', 'AHR leaves: 47']);
    });

    it('distinguishes moves, replacements, rights, changed AHR options and note edits', async () => {
        const candidate = structuredClone(source);
        const scheme = candidate.schemes[3];
        const moved = scheme.concepts.find(item => item.alternative === 'A1')!;
        moved.parent = scheme.concepts[0].uri;
        moved.level = 'advanced';
        moved.alternative = 'A2';
        scheme.concepts.at(-1)!.uri = scheme.uri + 'replacement';
        scheme.license = 'https://example.com/terms';
        candidate.notes.pop();
        const result = await planKmkUpdate(source, candidate);
        expect(result.issues.join()).toContain('changed rights');
        for (const key of ['Moved', 'Added', 'Removed', 'level', 'alternative', 'license', 'editorial']) {
            expect(result.changes.join()).toContain(key);
        }
        scheme.license = source.schemes[3].license;
        moved.level = 'both';
        expect((await planKmkUpdate(source, candidate)).issues.join()).toContain('parent');
    });

    it('requires a new upstream pin for new bytes and limits the delta to that file', async () => {
        const next = structuredClone(source);
        next.schemes[0].sha256 = 'f'.repeat(64);
        expect((await planKmkUpdate(source, next)).issues.join()).toContain('immutable input');
        next.schemes[0].revision = 'a'.repeat(40);
        const report = await planKmkUpdate(source, next);
        expect(report.issues).toEqual([]);
        expect(report.changes).toHaveLength(2);
        expect(report.changes.every(line => line.includes('Primary'))).toBe(true);
    });

    it('finds affected definitions on changed ancestors and flags dangling targets before apply', async () => {
        const temp = fileURLToPath(new URL('../../temp/kmk-update/', import.meta.url));
        mkdirSync(temp, {recursive: true});
        const specRoot = mkdtempSync(join(temp, 'spec-'));
        try {
            mkdirSync(join(specRoot, 'kmk'));
            const target = 'KMK.P22.i1.b2r-forms~01234567';
            writeFileSync(join(specRoot, 'kmk', 'primary.ts'), `export const spec = [{id:'${target}',labels:[]}];`);
            const next = structuredClone(source);
            next.schemes[1].concepts[1].summary = 'Unrelated change';
            expect((await planKmkUpdate(source, next, specRoot)).affectedDefinitions).toHaveLength(0);
            next.schemes[0].concepts[1].summary = 'Revised topic';
            expect((await planKmkUpdate(source, next, specRoot)).affectedDefinitions).toHaveLength(1);
            next.schemes[0].concepts.splice(3, 1);
            const report = await planKmkUpdate(source, next, specRoot);
            expect(report.affectedDefinitions[0]).toContain('b2r-forms');
            expect(report.issues).toEqual(['Unresolved competency: ' + target]);
            expect(compareKmk(source, next).affected.has('KMK.P22.i1.b2r')).toBe(true);
        } finally {
            rmSync(specRoot, {recursive: true, force: true});
        }
    });
});
