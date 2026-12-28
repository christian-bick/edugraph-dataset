import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {describe, expect, it} from 'vitest';
import {
    buildCoverageInputIdentity,
    coverageManifestIdentityIssues,
    coverageInputKey,
    coverageRepositoryDigest,
    coverageRepositorySnapshot,
    createCoverageRepositoryReader,
    repositoryProvenanceIssues,
    resolveOntologyProvenance
} from './coverage-identity.ts';
import {createWorkCounters} from './work-counters.ts';
import {canonicalStandardsIdentity} from './standards-source.ts';
import type {CanonicalStandardsIdentity} from './standards-source.ts';

const standards: CanonicalStandardsIdentity = {
    path: 'public/coverage/ccss-tree.json',
    sha256: 'b'.repeat(64),
    bytes: 46
};

function fixture() {
    const root = mkdtempSync(resolve(tmpdir(), 'edugraph-coverage-identity-'));
    mkdirSync(resolve(root, 'src', 'lib'), {recursive: true});
    mkdirSync(resolve(root, 'src', 'types'), {recursive: true});
    mkdirSync(resolve(root, 'src', 'spec', 'ccss'), {recursive: true});
    mkdirSync(resolve(root, 'src', 'spec', 'kmk'), {recursive: true});
    mkdirSync(resolve(root, 'data', 'standards'), {recursive: true});
    writeFileSync(resolve(root, 'data/standards/kmk.json'), '{"schemes":[]}');
    mkdirSync(resolve(root, 'src', 'generators', 'demo'), {recursive: true});
    mkdirSync(resolve(root, 'src', 'visuals', 'views', 'demo'), {recursive: true});
    mkdirSync(resolve(root, 'public', 'coverage'), {recursive: true});
    writeFileSync(resolve(root, 'src', 'lib', 'standards-coverage.ts'), 'coverage algorithm');
    writeFileSync(resolve(root, 'src', 'spec', 'ccss', 'grade.ts'), 'target spec');
    writeFileSync(
        resolve(root, 'src', 'generators', 'demo', 'spec.ts'),
        "import {capability} from './helpers.ts'; export const spec = capability;"
    );
    writeFileSync(resolve(root, 'src', 'generators', 'demo', 'helpers.ts'), 'export const capability = 1;');
    writeFileSync(
        resolve(root, 'src', 'generators', 'demo', 'generator.ts'),
        'class DemoGenerator implements ProblemGenerator<DemoProblem> {}'
    );
    writeFileSync(resolve(root, 'src', 'visuals', 'views', 'demo', 'spec.ts'), 'view spec');
    writeFileSync(resolve(root, 'src', 'visuals', 'views', 'demo', 'helpers.ts'), 'unrelated renderer helper');
    writeFileSync(
        resolve(root, 'src', 'types', 'problems.ts'),
        "export interface ViewTypeMap { 'demo': DemoProblem }"
    );
    writeFileSync(resolve(root, 'src', 'renderer.ts'), 'unrelated renderer');
    writeFileSync(resolve(root, 'src', 'coverage.test.ts'), 'test');
    writeFileSync(resolve(root, 'package.json'), JSON.stringify({
        dependencies: {'edugraph-ts': 'https://example.test/edugraph-ts.tgz'}
    }));
    writeFileSync(resolve(root, 'package-lock.json'), JSON.stringify({
        packages: {
            'node_modules/edugraph-ts': {
                version: '1.2.3',
                resolved: 'https://example.test/edugraph-ts.tgz',
                integrity: 'sha512-exact'
            }
        }
    }));
    writeFileSync(resolve(root, 'tsconfig.json'), '{}');
    writeFileSync(resolve(root, 'vite.config.js'), 'export default {}');
    writeFileSync(resolve(root, 'public', 'coverage', 'ccss-tree.json'), JSON.stringify({
        tree: {},
        standardsMap: {}
    }));
    return root;
}

describe('coverage input identity', () => {
    it('hashes union membership independently of comments, ordering, and interface fields', () => {
        const root = fixture();
        const path = resolve(root, 'src/types/problems.ts');
        const declarations = "export interface A { value: number }\nexport interface B {}\n";
        try {
            writeFileSync(path, `${declarations}export type Group = A | B;\nexport interface ViewTypeMap { demo: Group }`);
            const original = coverageRepositoryDigest(root);
            writeFileSync(path, '// Documentation change\nexport interface B {}\nexport interface A { renamed?: string }\n'
                + 'export interface ViewTypeMap { demo: Group }\nexport type Group = B | A;');
            expect(coverageRepositoryDigest(root)).toBe(original);
            writeFileSync(path, `${declarations}export type Group = A;\nexport interface ViewTypeMap { demo: Group }`);
            const narrowed = coverageRepositoryDigest(root);
            expect(narrowed).not.toBe(original);
            writeFileSync(path, `${declarations}export type Group = A | B;\nexport interface ViewTypeMap { demo: Group }`);
            expect(coverageRepositoryDigest(root)).toBe(original);
            const record = coverageRepositorySnapshot(root).files['src/types/problems.ts'];
            expect(record.problem_type_membership_sha256).toMatch(/^[a-f\d]{64}$/);
            expect(record.content).toBeUndefined();
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('restores raw problems.ts identity when it contains runtime code', () => {
        const root = fixture();
        const path = resolve(root, 'src/types/problems.ts');
        const declarations = 'export interface ViewTypeMap { demo: DemoProblem }\n';
        try {
            writeFileSync(path, declarations);
            const inert = coverageRepositoryDigest(root);
            writeFileSync(path, `${declarations}export const runtimeFlag = 1;`);
            const first = coverageRepositorySnapshot(root);
            expect(first.content_sha256).not.toBe(inert);
            expect(first.files['src/types/problems.ts'].content).toBeDefined();
            writeFileSync(path, `${declarations}export const runtimeFlag = 2;`);
            expect(coverageRepositoryDigest(root)).not.toBe(first.content_sha256);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('excludes inert closure bytes while retaining guards and authored target bytes', () => {
        const root = fixture();
        const typePath = resolve(root, 'src/types/shared.ts');
        const targetPath = resolve(root, 'src/spec/ccss/grade.ts');
        try {
            writeFileSync(typePath, 'export interface Shared { value: number }');
            writeFileSync(targetPath, 'export interface TargetModel {}');
            writeFileSync(resolve(root, 'src/generators/demo/spec.ts'),
                "import {Shared} from '../../types/shared.ts';\n"
                + "import {TargetModel} from '../../spec/ccss/grade.ts';\n"
                + 'export const spec = {} as Shared & TargetModel;');
            const first = coverageRepositorySnapshot(root);
            expect(first.files['src/types/shared.ts']).toEqual({runtime_inert: true});
            expect(first.files['src/spec/ccss/grade.ts'].content).toBeDefined();
            expect(first.files['src/spec/ccss/grade.ts'].runtime_inert).toBeUndefined();
            writeFileSync(typePath, '// Harmless\nexport interface Shared { renamed?: string }');
            expect(coverageRepositoryDigest(root)).toBe(first.content_sha256);
            writeFileSync(targetPath, '// Authored target input\nexport interface TargetModel {}');
            const targetChanged = coverageRepositoryDigest(root);
            expect(targetChanged).not.toBe(first.content_sha256);
            writeFileSync(typePath, 'export interface Shared {}\nexport const runtimeFlag = true;');
            expect(coverageRepositoryDigest(root)).not.toBe(targetChanged);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('records exact repository, standards, ontology, and selection inputs', () => {
        const root = fixture();
        try {
            const identity = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'main',
                sourceSha: 'd'.repeat(40),
                standards,
                grade: '2',
                excludeHighSchool: true,
                knownAssetsSha256: 'e'.repeat(64)
            });
            expect(identity).toMatchObject({
                schema_version: 6,
                producer_epoch: 'standards-coverage-v6',
                repository: {ref: 'main', sha: 'd'.repeat(40)},
                standards,
                ontology: {
                    package: 'edugraph-ts',
                    version: 'v1.2.3',
                    integrity: 'sha512-exact'
                },
                selection: {
                    standard: 'ccss',
                    dimension: 'content',
                    course: null,
                    grade: '2',
                    exclude_high_school: true,
                    known_assets_sha256: 'e'.repeat(64)
                }
            });
            expect(coverageInputKey(identity)).toMatch(/^[a-f\d]{64}$/);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('isolates standard, dimension and course identity with canonical defaults and stable option order', () => {
        const root = fixture();
        try {
            const base = {projectRoot: root, sourceRef: 'working-tree', sourceSha: 'working-tree'};
            expect(buildCoverageInputIdentity(base)).toEqual(buildCoverageInputIdentity({
                ...base, standard: 'ccss', dimension: 'content', course: null
            }));
            const kmk = {...base, standard: 'kmk' as const};
            const all = buildCoverageInputIdentity(kmk);
            expect(all.standards).toMatchObject({path: 'data/standards/kmk.json', bytes: 14});
            const course = {level: 'basic', a: 'A1', b: 'B1'} as const;
            const basic = buildCoverageInputIdentity({...kmk, course});
            expect(coverageInputKey(buildCoverageInputIdentity({
                ...kmk, course: {b: 'B1', a: 'A1', level: 'basic'}
            }))).toBe(coverageInputKey(basic));
            const variants = [
                all, basic,
                buildCoverageInputIdentity({...kmk, course: {...course, a: 'A2'}}),
                buildCoverageInputIdentity({...kmk, course: {...course, b: 'B2'}}),
                buildCoverageInputIdentity({...kmk, course: {...course, level: 'advanced'}}),
                buildCoverageInputIdentity({...kmk, dimension: 'processes'}),
                buildCoverageInputIdentity({...kmk, knownAssetsSha256: 'changed'}),
                {...all, selection: {...all.selection, standard: 'ccss' as const}}
            ];
            expect(new Set(variants.map(coverageInputKey)).size).toBe(variants.length);
            const manifest = {
                schema_version: 4, channel: 'preview' as const, source_ref: base.sourceRef, source_sha: base.sourceSha,
                generated_at: '2026-12-28', ontology_version: basic.ontology.version,
                core_input_key: coverageInputKey(basic), inputs: basic
            };
            const options = {projectRoot: root, manifest};
            expect(coverageManifestIdentityIssues(options)).toEqual([]);
            expect(coverageManifestIdentityIssues({...options, expectedInputs: all}))
                .toContain('Coverage selection does not match current inputs.');
            writeFileSync(resolve(root, all.standards.path), '{"schemes":[1]}');
            expect(coverageManifestIdentityIssues(options))
                .toContain('Coverage canonical standards identity does not match current inputs.');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('scans capabilities once, follows transitive target imports and keeps each consumer’s own guards', () => {
        const root = fixture();
        try {
            const shared = resolve(root, 'src/lib/shared.ts');
            const bridge = resolve(root, 'src/lib/bridge.ts');
            const type = resolve(root, 'src/types/ccss-only.ts');
            writeFileSync(shared, 'export const value = 1;');
            writeFileSync(bridge, "export {value} from './shared.ts';");
            writeFileSync(type, 'export interface Options {}');
            writeFileSync(resolve(root, 'src/spec/ccss/grade.ts'),
                "import {Options} from '../../types/ccss-only.ts'; export {value} from '../../lib/bridge.ts';");
            const stage = resolve(root, 'src/spec/kmk/stage.ts');
            writeFileSync(stage, "export {value} from '../../lib/bridge.ts';");
            const counters = createWorkCounters();
            const read = createCoverageRepositoryReader(root, counters);
            expect(counters.get('coverage_repository.capability_scans')).toBe(0);
            const ccss = read('ccss');
            const kmk = read('kmk');
            expect(counters.get('coverage_repository.capability_scans')).toBe(1);
            expect(counters.get('coverage_repository.target_scans')).toBe(2);
            expect(ccss.files['src/types/ccss-only.ts']).toEqual({runtime_inert: true});
            expect(kmk.files['src/types/ccss-only.ts']).toBeUndefined();
            expect(kmk.files['src/spec/ccss/grade.ts']).toBeUndefined();
            expect(ccss.files['src/spec/kmk/stage.ts']).toBeUndefined();
            expect(kmk.files['src/lib/shared.ts']?.content).toBeDefined();
            expect(ccss.files['src/lib/shared.ts']).toEqual(kmk.files['src/lib/shared.ts']);
            expect(coverageRepositorySnapshot(root, 'kmk')).toEqual(kmk);
            writeFileSync(shared, 'export const value = 2;');
            const changed = createCoverageRepositoryReader(root);
            expect(changed('ccss').content_sha256).not.toBe(ccss.content_sha256);
            expect(changed('kmk').content_sha256).not.toBe(kmk.content_sha256);
            writeFileSync(shared, 'export const value = 1;');
            writeFileSync(stage, 'export const value = 3;');
            expect(coverageRepositoryDigest(root, 'ccss')).toBe(ccss.content_sha256);
            expect(coverageRepositoryDigest(root, 'kmk')).not.toBe(kmk.content_sha256);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('treats source refs as projections while retaining immutable source identity', () => {
        const root = fixture();
        try {
            const main = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'main',
                sourceSha: 'd'.repeat(40),
                standards
            });
            const release = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'v1.2.3',
                sourceSha: 'd'.repeat(40),
                standards
            });
            expect(coverageInputKey(main)).toBe(coverageInputKey(release));

            const differentCommit = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'main',
                sourceSha: 'e'.repeat(40),
                standards
            });
            expect(coverageInputKey(differentCommit)).toBe(coverageInputKey(main));
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('tracks authored model inputs while leaving coverage machinery outside identity', () => {
        const root = fixture();
        try {
            const initial = coverageRepositoryDigest(root);
            writeFileSync(resolve(root, 'src', 'coverage.test.ts'), 'changed test');
            expect(coverageRepositoryDigest(root)).toBe(initial);
            mkdirSync(resolve(root, 'src', 'node_modules', '.vite', 'vitest'), {recursive: true});
            writeFileSync(
                resolve(root, 'src', 'node_modules', '.vite', 'vitest', 'results.json'),
                '{"generated":true}'
            );
            expect(coverageRepositoryDigest(root)).toBe(initial);
            writeFileSync(resolve(root, 'src', 'renderer.ts'), 'changed unrelated renderer');
            expect(coverageRepositoryDigest(root)).toBe(initial);
            writeFileSync(
                resolve(root, 'src', 'generators', 'demo', 'generator.ts'),
                'class DemoGenerator implements ProblemGenerator<DemoProblem> { changed = true; }'
            );
            expect(coverageRepositoryDigest(root)).toBe(initial);
            writeFileSync(
                resolve(root, 'src', 'visuals', 'views', 'demo', 'helpers.ts'),
                'changed unimported renderer helper'
            );
            expect(coverageRepositoryDigest(root)).toBe(initial);

            writeFileSync(
                resolve(root, 'src', 'generators', 'demo', 'helpers.ts'),
                'export const capability = 2;'
            );
            expect(coverageRepositoryDigest(root)).not.toBe(initial);

            const changedHelper = coverageRepositoryDigest(root);
            writeFileSync(resolve(root, 'src', 'generators', 'demo', 'spec.ts'), 'changed capability');
            expect(coverageRepositoryDigest(root)).not.toBe(changedHelper);

            const changedCapability = coverageRepositoryDigest(root);
            writeFileSync(resolve(root, 'src', 'spec', 'ccss', 'grade.ts'), 'changed target');
            expect(coverageRepositoryDigest(root)).not.toBe(changedCapability);

            const changedTarget = coverageRepositoryDigest(root);
            writeFileSync(resolve(root, 'src', 'lib', 'standards-coverage.ts'), 'changed algorithm');
            expect(coverageRepositoryDigest(root)).toBe(changedTarget);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('records per-file observation identities without changing repository identity', () => {
        const root = fixture();
        try {
            const snapshot = coverageRepositorySnapshot(root);
            expect(snapshot.content_sha256).toBe(coverageRepositoryDigest(root));
            expect(snapshot.files['src/generators/demo/generator.ts']?.generator_problem_type)
                .toMatchObject({generator: 'demo'});
            expect(snapshot.files['src/generators/demo/helpers.ts']?.content).toBeDefined();
            expect(snapshot.files['src/visuals/views/demo/helpers.ts']).toBeUndefined();
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('keeps presentation assets outside semantic coverage identity', () => {
        const root = fixture();
        try {
            mkdirSync(resolve(root, 'public', 'icons'), {recursive: true});
            writeFileSync(resolve(root, 'public', 'icons', 'demo.svg'), '<svg>one</svg>');
            writeFileSync(
                resolve(root, 'src', 'generators', 'demo', 'spec.ts'),
                "export const capability = '/icons/demo.svg';"
            );
            const before = coverageRepositoryDigest(root);
            writeFileSync(resolve(root, 'public', 'icons', 'demo.svg'), '<svg>two</svg>');
            expect(coverageRepositoryDigest(root)).toBe(before);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('reuses coverage computation across ontology versions when used semantics are unchanged', () => {
        const root = fixture();
        try {
            const repositoryBefore = coverageRepositoryDigest(root);
            const before = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'main',
                sourceSha: 'd'.repeat(40),
                standards,
                ontologyUsageSha256: 'f'.repeat(64)
            });
            writeFileSync(resolve(root, 'package.json'), JSON.stringify({
                dependencies: {'edugraph-ts': 'https://example.test/edugraph-ts-v2.tgz'}
            }));
            writeFileSync(resolve(root, 'package-lock.json'), JSON.stringify({
                packages: {
                    'node_modules/edugraph-ts': {
                        version: '2.0.0',
                        resolved: 'https://example.test/edugraph-ts-v2.tgz',
                        integrity: 'sha512-v2'
                    }
                }
            }));
            const after = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'main',
                sourceSha: 'd'.repeat(40),
                standards,
                ontologyUsageSha256: 'f'.repeat(64)
            });

            expect(coverageRepositoryDigest(root)).toBe(repositoryBefore);
            expect(after.ontology.version).toBe('v2.0.0');
            expect(coverageInputKey(after)).toBe(coverageInputKey(before));
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('fails closed when ontology lock provenance is incomplete or inconsistent', () => {
        const root = fixture();
        try {
            const provenance = resolveOntologyProvenance(root);
            expect(provenance.version).toBe('v1.2.3');
            writeFileSync(resolve(root, 'package.json'), JSON.stringify({
                dependencies: {'edugraph-ts': 'https://example.test/different.tgz'}
            }));
            expect(() => resolveOntologyProvenance(root)).toThrow('dependency and lock resolution differ');
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('rejects stale or internally inconsistent coverage manifests', () => {
        const root = fixture();
        try {
            const canonicalStandards = canonicalStandardsIdentity(root);
            const inputs = buildCoverageInputIdentity({
                projectRoot: root,
                sourceRef: 'working-tree',
                sourceSha: 'working-tree',
                standards: canonicalStandards
            });
            const manifest = {
                schema_version: 4,
                channel: 'preview' as const,
                source_ref: 'working-tree',
                source_sha: 'working-tree',
                generated_at: '2026-08-21T00:00:00.000Z',
                ontology_version: 'v1.2.3',
                core_input_key: coverageInputKey(inputs),
                inputs
            };
            expect(coverageManifestIdentityIssues({projectRoot: root, manifest})).toEqual([]);
            const issues = (changes: Partial<typeof manifest>) =>
                coverageManifestIdentityIssues({projectRoot: root, manifest: {...manifest, ...changes}});
            expect(issues({schema_version: 3})).toEqual(['Unsupported coverage manifest schema: 3.']);
            expect(issues({inputs: {...inputs, schema_version: 5}})).toEqual(['Unsupported coverage input schema: 5.']);
            expect(issues({
                source_ref: 'other', ontology_version: 'other',
                inputs: {...inputs, producer_epoch: 'old', ontology: {...inputs.ontology, integrity: 'other'}}
            })).toEqual(expect.arrayContaining([
                'Unsupported coverage producer epoch: old.',
                'Coverage source_ref/source_sha do not mirror repository input provenance.',
                'Coverage ontology_version does not mirror ontology input provenance.',
                'Coverage ontology provenance or used semantics do not match current inputs.'
            ]));
            expect(repositoryProvenanceIssues(root, {...inputs.repository, sha: 'invalid'}))
                .toEqual([expect.stringContaining('40-character Git SHA')]);
            expect(repositoryProvenanceIssues(root, {...inputs.repository, sha: 'f'.repeat(40)}))
                .toEqual([expect.stringContaining('current Git HEAD cannot be verified')]);

            writeFileSync(resolve(root, 'src', 'spec', 'ccss', 'grade.ts'), 'stale now');
            expect(coverageManifestIdentityIssues({projectRoot: root, manifest}))
                .toEqual(expect.arrayContaining([
                    expect.stringContaining('does not match current inputs'),
                    expect.stringContaining('repository content digest')
                ]));
            expect(coverageManifestIdentityIssues({
                projectRoot: root,
                manifest: {...manifest, core_input_key: '0'.repeat(64)}
            })).toEqual(expect.arrayContaining([
                expect.stringContaining('does not match recorded inputs')
            ]));
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});
