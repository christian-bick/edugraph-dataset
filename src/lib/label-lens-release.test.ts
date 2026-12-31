import * as childProcess from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {labelLensRegistry} from './label-lenses.ts';
import {buildLabelLensRelease, labelLensReleaseIssues, parseLabelLensReleaseArgs,
    serializeLabelLensRelease, type LabelLensRelease, type LabelLensReleaseOptions} from './label-lens-release.ts';

vi.mock('node:child_process', async importOriginal => ({
    ...await importOriginal<typeof import('node:child_process')>(), execFileSync: vi.fn()
}));

// Match the installed package reported to the synthetic stable-release lock below.
vi.mock('node:module', async importOriginal => {
    const actual = await importOriginal<typeof import('node:module')>();
    return {...actual, createRequire: (filename: string | URL) => new Proxy(actual.createRequire(filename), {
        apply(require, receiver, args) {
            return args[0] === 'edugraph-ts/package.json' ? {version: '0.37.0'} : Reflect.apply(require, receiver, args);
        }
    })};
});

const sourceSha = 'a'.repeat(40);
const dependency = 'https://github.com/christian-bick/edugraph-ontology/releases/download/v0.37.0/edugraph-ts.tgz';
let projectRoot: string, head: string, status: string;
let options: LabelLensReleaseOptions;
function packageFiles(version = '0.37.0', resolved = dependency): void {
    writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({dependencies: {'edugraph-ts': dependency}}));
    writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({packages: {
        'node_modules/edugraph-ts': {version, resolved, integrity: 'sha512-exact-release'}}}));
}

beforeEach(() => {
    projectRoot = mkdtempSync(resolve(tmpdir(), 'edugraph-label-lens-release-'));
    packageFiles(); head = sourceSha; status = '';
    options = {projectRoot, repository: 'christian-bick/edugraph-exercises', revision: 'v0.37.0-01'};
    vi.mocked(childProcess.execFileSync).mockImplementation((file, args) => {
        expect(file).toBe('git');
        if (JSON.stringify(args) === JSON.stringify(['rev-parse', '--verify', 'HEAD'])) return `${head}\n`;
        if (JSON.stringify(args) === JSON.stringify(['status', '--porcelain=v1', '--untracked-files=all'])) return status;
        throw new Error('Unexpected Git operation');
    });
});
afterEach(() => {vi.restoreAllMocks(); rmSync(projectRoot, {recursive: true, force: true});});

describe('portable label-lens release', () => {
    it('binds the shared catalog and policy to exact ontology, dataset and current source provenance', () => {
        const artifact = buildLabelLensRelease(options);
        expect(artifact).toEqual({schema_version: 2, supervision: {filename: 'lens-supervision.json', schema_version: 1},
            dataset: {repository: 'christian-bick/edugraph-exercises', revision: 'v0.37.0-01'},
            source: {sha: sourceSha}, ontology: {package: 'edugraph-ts', version: 'v0.37.0',
                dependency, resolved: dependency, integrity: 'sha512-exact-release'},
            lens_policy_hash: labelLensRegistry.policyHash, catalog: labelLensRegistry.snapshot});
        expect(artifact.catalog.lenses).toHaveLength(14);
        expect(artifact.catalog.lenses.flatMap(lens => lens.members)).toHaveLength(109);
        expect(artifact.catalog.lenses.every(lens => lens.root.startsWith('http://edugraph.io/edu/')
            && lens.members.every(label => label.startsWith('http://edugraph.io/edu/')))).toBe(true);
        expect(childProcess.execFileSync).toHaveBeenCalledWith('git', ['rev-parse', '--verify', 'HEAD'], {cwd: projectRoot, encoding: 'utf8'});
        expect(labelLensReleaseIssues(JSON.parse(serializeLabelLensRelease(artifact)), artifact)).toEqual([]);
    });

    it('is deterministic without a build timestamp and returns an isolated snapshot', () => {
        const artifact = buildLabelLensRelease({...options, sourceSha});
        const first = serializeLabelLensRelease(artifact);
        expect(serializeLabelLensRelease(buildLabelLensRelease(options))).toBe(first);
        expect(first.endsWith('\n')).toBe(true);
        expect(first).not.toContain(projectRoot);
        artifact.catalog.lenses[0].members.push('foreign');
        expect(serializeLabelLensRelease(buildLabelLensRelease(options))).toBe(first);
    });

    it('accepts a full immutable dataset commit and a release without a revision suffix', () => {
        expect(buildLabelLensRelease({...options, revision: 'b'.repeat(40)}).dataset.revision).toBe('b'.repeat(40));
        expect(buildLabelLensRelease({...options, revision: 'v0.37.0'}).dataset.revision).toBe('v0.37.0');
    });

    it.each(['', 'owner', 'owner/repo/extra', ' owner/repo', 'owner/repo '])('rejects invalid repository %j', repository => {
        expect(() => buildLabelLensRelease({...options, repository})).toThrow('owner/name');
    });
    it.each(['', 'main', 'latest', '73c25e1e', 'v0.37.0-bad', 'v0.37.0-01 '])('rejects mutable or malformed revision %j', revision => {
        expect(() => buildLabelLensRelease({...options, revision})).toThrow('immutable release tag or full commit');
    });
    it('rejects a release tag for a different ontology version', () => {
        expect(() => buildLabelLensRelease({...options, revision: 'v0.31.0-01'})).toThrow('align with the ontology');
    });
    it('rejects a lock that does not describe the imported ontology', () => {
        packageFiles('0.31.0');
        expect(() => buildLabelLensRelease(options)).toThrow('Installed label-lens ontology version differs');
    });
    it('rejects mismatched dependency and lock provenance through the shared helper', () => {
        packageFiles('0.37.0', 'https://example.test/other.tgz');
        expect(() => buildLabelLensRelease(options)).toThrow('dependency and lock resolution differ');
    });
    it.each(['b'.repeat(40), 'HEAD', 'a'.repeat(7), ''])('rejects a claimed source %j differing from HEAD', claimed => {
        expect(() => buildLabelLensRelease({...options, sourceSha: claimed})).toThrow('must match the checked-out HEAD');
    });
    it('rejects unresolved or malformed actual source identity', () => {
        head = 'HEAD'; expect(() => buildLabelLensRelease(options)).toThrow('full label-lens source commit');
    });
    it.each([' M src/validation/label-lenses.ts\n', '?? untracked.ts\n', 'M  package-lock.json\n'])('rejects dirty source state %j', dirty => {
        status = dirty; expect(() => buildLabelLensRelease(options)).toThrow('clean source worktree');
    });
});

describe('release catalog validation', () => {
    it.each([null, [], 'catalog', 1].map(value => ({value})))('rejects non-object JSON $value', ({value}) => {
        expect(labelLensReleaseIssues(value, buildLabelLensRelease(options))).toEqual(['Label-lens catalog must be a JSON object.']);
    });
    const mutations: [string, (value: LabelLensRelease) => void][] = [
        ['schema_version', value => {(value as {schema_version: number}).schema_version = 1;}],
        ['supervision', value => {(value.supervision as {filename: string}).filename = 'other.json';}],
        ['dataset', value => {value.dataset.revision = 'v0.37.0-02';}],
        ['dataset', value => {value.dataset.repository = 'other/dataset';}],
        ['source', value => {value.source.sha = 'b'.repeat(40);}],
        ['ontology', value => {value.ontology.integrity = 'sha512-different';}],
        ['ontology', value => {value.ontology.version = 'v0.31.0';}],
        ['lens_policy_hash', value => {value.lens_policy_hash = 'b'.repeat(64);}],
        ['catalog', value => {value.catalog.lenses[0].members.pop();}],
        ['catalog', value => {value.catalog.lenses[0].members.push(value.catalog.lenses[0].members[0]);}],
        ['catalog', value => {value.catalog.lenses.reverse();}],
        ['catalog', value => {value.catalog.lenses[0].members.reverse();}],
        ['catalog', value => {value.catalog.conflicts.pop();}],
        ['catalog', value => {value.catalog.lenses[0].members[0] = 'foreign';}]
    ];
    it.each(mutations)('rejects stale or tampered %s', (field, mutate) => {
        const expected = buildLabelLensRelease(options), candidate = structuredClone(expected);
        mutate(candidate);
        expect(labelLensReleaseIssues(candidate, expected)).toContain(`Label-lens ${field} differs from the current source, ontology or expected release provenance.`);
    });
    it('rejects missing and unexpected fields at the top level and within provenance', () => {
        const expected = buildLabelLensRelease(options);
        const {catalog: _catalog, ...missing} = expected;
        expect(labelLensReleaseIssues(missing, expected)).toHaveLength(2);
        expect(labelLensReleaseIssues({...expected, generated_at: 'unversioned'}, expected))
            .toEqual(['Label-lens catalog has missing or unexpected fields.']);
        expect(labelLensReleaseIssues({...expected, source: {...expected.source, dirty: false}}, expected)[0]).toContain('source differs');
    });
    it('accepts semantic JSON object-key reordering without accepting reordered member arrays', () => {
        const expected = buildLabelLensRelease(options);
        const reordered = {...Object.fromEntries(Object.entries(expected).reverse()), dataset: {
            revision: expected.dataset.revision, repository: expected.dataset.repository}};
        expect(labelLensReleaseIssues(reordered, expected)).toEqual([]);
    });
});

describe('label-lens release CLI options', () => {
    it.each(['generate', 'validate'] as const)('parses required %s options and independently supplied release identity', mode => {
        const flag = mode === 'generate' ? 'output' : 'catalog';
        expect(parseLabelLensReleaseArgs([`--${flag}=temp/label-lenses.json`, '--revision=v0.37.0-01'], mode))
            .toEqual({artifactPath: 'temp/label-lenses.json', repository: 'christian-bick/edugraph-exercises', revision: 'v0.37.0-01'});
        expect(parseLabelLensReleaseArgs([`--${flag}=temp/label-lenses.json`, '--revision=v0.37.0-01',
            '--repository=other/dataset', `--source-sha=${sourceSha}`], mode)).toMatchObject({repository: 'other/dataset', sourceSha});
    });
    it.each([
        ['--output=x', '--revision=v0.37.0-01', '--unknown=value'],
        ['--output=x', '--output=y', '--revision=v0.37.0-01'],
        ['--output=', '--revision=v0.37.0-01'],
        ['--output= ', '--revision=v0.37.0-01'],
        ['--output=x', '--revision'],
        ['--catalog=x', '--revision=v0.37.0-01']
    ])('rejects ambiguous or unsupported options %j', (...args) => {
        expect(() => parseLabelLensReleaseArgs(args, 'generate')).toThrow('Usage: npm run generate:label-lenses --');
    });
    it('requires both the artifact locator and the expected release revision', () => {
        expect(() => parseLabelLensReleaseArgs([], 'generate')).toThrow('--output');
        expect(() => parseLabelLensReleaseArgs(['--catalog=x'], 'validate')).toThrow('--revision');
    });
});
