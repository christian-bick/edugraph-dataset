import {mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {ccssPaths, publishCoverage, readCoveragePublication} from './coverage-publication.ts';

const folder = fileURLToPath(new URL('../../temp/coverage-publication/', import.meta.url));
let dir: string;
beforeEach(() => {
    mkdirSync(folder, {recursive: true});
    dir = mkdtempSync(resolve(folder, 'case-'));
});
afterEach(() => rmSync(dir, {recursive: true, force: true}));

describe('coverage publications', () => {
    it('retains older versioned paths, refreshes the aliases and limits latest to CCSS', () => {
        const {bundles} = localSnapshotPayload('today');
        const {bundles: next} = localSnapshotPayload('tomorrow');
        const first = publishCoverage(dir, bundles);
        const second = publishCoverage(dir, next);
        expect(second.bundles.map(entry => entry.standard)).toEqual(['ccss', 'kmk']);
        expect(first.bundles[1].version).not.toEqual(second.bundles[1].version);
        expect(JSON.parse(readFileSync(resolve(dir, first.bundles[1].manifest), 'utf8'))).toEqual(bundles[1].manifest);
        expect(readCoveragePublication(dir)).toEqual(next);
        const [ccss] = bundles;
        ccss.manifest.channel = 'latest';
        expect(publishCoverage(dir, [ccss]).bundles).toHaveLength(1);
        expect(readCoveragePublication(dir)).toEqual([ccss]);
        writeFileSync(resolve(dir, ccssPaths.manifest), '{}');
        expect(() => readCoveragePublication(dir)).toThrow('compatibility file');
    });

    it('rejects mixed or incomplete snapshots without superseding the last valid catalog', () => {
        const {bundles} = localSnapshotPayload('first');
        const {bundles: [ccss, kmk]} = localSnapshotPayload('second');
        publishCoverage(dir, bundles);
        expect(() => publishCoverage(dir, [])).toThrow('No coverage');
        expect(() => publishCoverage(dir, [ccss])).toThrow('Incomplete');
        expect(() => publishCoverage(dir, [ccss, bundles[1]])).toThrow('Inconsistent');
        kmk.manifest.inputs.selection.standard = undefined;
        expect(() => publishCoverage(dir, [ccss, kmk])).toThrow('Missing standard');
        expect(readCoveragePublication(dir)).toEqual(bundles);
    });

    it('rejects unsupported, ambiguous and unsafe catalog references before reading files', () => {
        const catalog = publishCoverage(dir, localSnapshotPayload('today').bundles);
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
