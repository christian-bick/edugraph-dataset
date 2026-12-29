import {mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {
    ccssPaths, channelSelections, publishCoverage, publishPreview, readCoveragePublication, readCurrentCoveragePublication
} from './coverage-publication.ts';
import * as catalog from './spec-catalog.ts';

const folder = fileURLToPath(new URL('../../temp/coverage-publication/', import.meta.url));
let dir: string;
beforeEach(() => {
    mkdirSync(folder, {recursive: true});
    dir = mkdtempSync(resolve(folder, 'case-'));
});
afterEach(() => {
    vi.restoreAllMocks();
    rmSync(dir, {recursive: true, force: true});
});

describe('coverage publications', () => {
    it('retains older paths, refreshes aliases and keeps isolated modules in Preview only', async () => {
        const union = vi.spyOn(catalog, 'listUnionSpecs').mockResolvedValue(['ccss']);
        const {bundles} = localSnapshotPayload('today');
        const {bundles: next} = localSnapshotPayload('tomorrow');
        const first = await publishCoverage(dir, bundles);
        const second = publishPreview(dir, next);
        expect(union).not.toHaveBeenCalled();
        expect(second.bundles.map(entry => entry.standard)).toEqual(['ccss', 'kmk']);
        expect(first.bundles[1].version).not.toEqual(second.bundles[1].version);
        expect(JSON.parse(readFileSync(resolve(dir, first.bundles[1].manifest), 'utf8'))).toEqual(bundles[1].manifest);
        expect(await readCurrentCoveragePublication(dir)).toEqual(next);
        const [ccss] = bundles;
        ccss.manifest.channel = 'latest';
        expect((await publishCoverage(dir, [ccss])).bundles).toHaveLength(1);
        expect(await readCurrentCoveragePublication(dir)).toEqual([ccss]);
        union.mockResolvedValue(['ccss', 'kmk']);
        await expect(readCurrentCoveragePublication(dir)).rejects.toThrow('Incomplete');
        expect(readCoveragePublication(dir)).toEqual([ccss]);
        writeFileSync(resolve(dir, ccssPaths.manifest), '{}');
        expect(() => readCoveragePublication(dir)).toThrow('compatibility file');
    });

    it('binds local release checks to union order and CCSS aliases to identity across releases', async () => {
        const union = vi.spyOn(catalog, 'listUnionSpecs').mockResolvedValue(['kmk', 'ccss']);
        const {bundles: [ccss, kmk]} = localSnapshotPayload('joint');
        ccss.manifest.channel = kmk.manifest.channel = 'latest';
        const joint = [kmk, ccss];
        expect(() => publishPreview(dir, joint)).toThrow('Expected Preview');
        await expect(publishCoverage(dir, [ccss, kmk])).rejects.toThrow('Expected kmk/content');
        ccss.manifest.inputs.selection.exclude_high_school = true;
        await expect(publishCoverage(dir, joint)).rejects.toThrow('all ccss/content source leaves');
        ccss.manifest.inputs.selection.exclude_high_school = false;
        const publication = await publishCoverage(dir, joint);
        expect(publication.bundles.map(item => item.standard)).toEqual(['kmk', 'ccss']);
        expect(await readCurrentCoveragePublication(dir)).toEqual(joint);
        expect(JSON.parse(readFileSync(resolve(dir, ccssPaths.tree), 'utf8'))).toEqual(ccss.tree);
        union.mockResolvedValue(['ccss']);
        await expect(publishCoverage(dir, [ccss, kmk])).rejects.toThrow('Incomplete');
        await expect(readCurrentCoveragePublication(dir)).rejects.toThrow('Incomplete');
        expect(readCoveragePublication(dir)).toEqual(joint);
        union.mockResolvedValue(['kmk']);
        await expect(publishCoverage(dir, [kmk])).rejects.toThrow('Missing CCSS');
        union.mockResolvedValue(['ccss', 'unknown']);
        await expect(channelSelections('latest')).rejects.toThrow('unknown');
    });

    it('rejects mixed or incomplete snapshots without superseding the last valid catalog', () => {
        const {bundles} = localSnapshotPayload('first');
        const {bundles: [ccss, kmk]} = localSnapshotPayload('second');
        publishPreview(dir, bundles);
        expect(() => publishPreview(dir, [])).toThrow('No coverage');
        expect(() => publishPreview(dir, [ccss])).toThrow('Incomplete');
        expect(() => publishPreview(dir, [ccss, bundles[1]])).toThrow('Inconsistent');
        kmk.manifest.inputs.selection.standard = undefined;
        expect(() => publishPreview(dir, [ccss, kmk])).toThrow('Missing standard');
        expect(readCoveragePublication(dir)).toEqual(bundles);
    });

    it('rejects unsupported, ambiguous and unsafe catalog references before reading files', () => {
        const catalog = publishPreview(dir, localSnapshotPayload('today').bundles);
        const [first, second] = catalog.bundles;
        expect(() => parseCoverageCatalog({}, 'preview')).toThrow('schema');
        expect(() => parseCoverageCatalog(catalog, 'latest')).toThrow('channel');
        expect(() => parseCoverageCatalog({...catalog, bundles: []})).toThrow('Incomplete');
        for (const invalid of [first, {...second, tree: '../ccss-tree.json'}, {...second, version: 'x'},
            {...second, dimension: 'ontology'}, {...second, core_input_key: null}]) {
            expect(() => parseCoverageCatalog({...catalog, bundles: [first, invalid]})).toThrow('bundle');
        }
        rmSync(resolve(dir, first.tree));
        expect(() => readCoveragePublication(dir)).toThrow('ENOENT');
    });
});
