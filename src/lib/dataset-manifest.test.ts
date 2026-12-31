import {Ability, Area, Scope} from 'edugraph-ts';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it, vi} from 'vitest';
import * as problemIdentity from '../types/problem-identity.ts';
import {SourceContentIndex, digestIdentity} from './content-identity.ts';
import {buildGenerationGraph, moduleFilterMatches} from './dataset-manifest.ts';
import type {DependencyGraphSnapshot} from './dependency-planner.ts';
import {renderDependencies} from './evidence-graph.ts';
import {matchTargets} from './matching.ts';

function project() {
    const root = fileURLToPath(new URL('../../temp/generation-graph/', import.meta.url));
    mkdirSync(root, {recursive: true});
    return mkdtempSync(resolve(root, 'graph-'));
}

describe('moduleFilterMatches', () => {
    it('matches filters as discovery does and unknown paths conservatively', () => {
        expect(moduleFilterMatches('foo', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('statistics/foo', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('statistics', 'foo', 'statistics/foo')).toBe(true);
        expect(moduleFilterMatches('geometry', 'foo', 'statistics/foo')).toBe(false);
        expect(moduleFilterMatches('bar', 'bar', 'bar')).toBe(true);
        expect(moduleFilterMatches('views', 'bar', 'bar')).toBe(false);
        expect(moduleFilterMatches('anything', 'foo', undefined)).toBe(true);
    });
});

describe('buildGenerationGraph', () => {
    it('invalidates only the owning family when its identity projection version changes', () => {
        const projectRoot = project();
        const write = (file: string, content: string) => {
            const path = resolve(projectRoot, file);
            mkdirSync(resolve(path, '..'), {recursive: true});
            writeFileSync(path, content);
        };
        const models = [
            {generatorId: 'beakers', viewId: 'beaker-view', problemType: 'MeasurementLinePlotFractionProblem'},
            {generatorId: 'lengths', viewId: 'length-view', problemType: 'MeasurementDataProblem'}
        ];
        const generators = models.map(({generatorId, problemType}) => ({generatorId, problemType,
            generalLabels: [Area.StatisticalVariable], labels: [Area.StatisticalVariable], schema: {},
            spec: {generatorId, generalLabels: [Area.StatisticalVariable]},
            module: {id: generatorId, relativePath: generatorId, absolutePath: resolve(projectRoot, 'src/generators', generatorId), category: null}}));
        const views = models.map(({viewId, problemType}) => ({viewId, problemType,
            generalLabels: [Ability.ProcedureExecution], supportedLabels: [Ability.ProcedureExecution], schema: {},
            spec: {viewId, generalLabels: [Ability.ProcedureExecution]},
            module: {id: viewId, relativePath: viewId, absolutePath: resolve(projectRoot, 'src/visuals/views', viewId), category: null}}));
        const options = {projectRoot, specName: 'ccss',
            targets: [{id: 'target', labels: [Area.StatisticalVariable, Ability.ProcedureExecution]}],
            generators, views, rendererEnvironment: 'canonical'};
        try {
            const dependency = 'https://example.test/ontology-v1.tgz';
            write('package.json', JSON.stringify({dependencies: {'edugraph-ts': dependency}}));
            write('package-lock.json', JSON.stringify({packages: {'node_modules/edugraph-ts': {
                version: '1.0.0', resolved: dependency, integrity: 'sha512-v1'}}}));
            for (const {generatorId, viewId} of models) {
                write(`src/generators/${generatorId}/spec.ts`, 'export const spec = {};');
                write(`src/generators/${generatorId}/generator.ts`, 'export const generator = {};');
                write(`src/visuals/views/${viewId}/spec.ts`, 'export const spec = {};');
                write(`src/visuals/views/${viewId}/view.tsx`, 'export const view = {};');
            }
            const previous = buildGenerationGraph(options);
            const lookup = problemIdentity.problemIdentityVersion;
            const policy = vi.spyOn(problemIdentity, 'problemIdentityVersion').mockImplementation(type =>
                type === 'MeasurementLinePlotFractionProblem' ? 'revised-projection' : lookup(type));
            let current: DependencyGraphSnapshot;
            try {current = buildGenerationGraph(options);} finally {policy.mockRestore();}
            const beakerPair = 'beakers#beaker-view', otherPair = 'lengths#length-view';
            expect(previous.nodes[`pair:${beakerPair}`].input_hash).toBe(digestIdentity({
                pipeline: 'canonical-final-annotations-v1:beaker-observation-multiset-v1', renderer: 'canonical', pair: beakerPair
            }));
            expect(current.nodes[`pair:${beakerPair}`].input_hash)
                .not.toBe(previous.nodes[`pair:${beakerPair}`].input_hash);
            expect(current.nodes[`pair:${otherPair}`]).toEqual(previous.nodes[`pair:${otherPair}`]);
            expect(current.nodes[`pair:${otherPair}`].input_hash).toBe(digestIdentity({
                pipeline: 'canonical-final-annotations-v1', renderer: 'canonical', pair: otherPair
            }));
            expect(current.matching_index).toEqual(previous.matching_index);
        } finally {rmSync(projectRoot, {recursive: true, force: true});}
    });

    it.each(['generator', 'view'] as const)('tracks %s inference source and output semantics without matching on outputs', role => {
        const projectRoot = project();
        const dependency = 'https://example.test/ontology-v1.tgz';
        const write = (file: string, content: string) => {
            const target = resolve(projectRoot, file);
            mkdirSync(resolve(target, '..'), {recursive: true});
            writeFileSync(target, content);
        };
        const generatorDir = resolve(projectRoot, 'src/generators/demo');
        const viewDir = resolve(projectRoot, 'src/visuals/views/demo-view');
        const output = Scope.MultipleDigitLargestOperand;
        const replacement = Scope.SingleDigitLargestOperand;
        const infer = () => {throw new Error('Identity discovery must not execute inference.');};
        const target = {id: 'target', labels: [Area.Addition, Ability.ProcedureExecution]};
        const generator = {
            generatorId: 'demo', generalLabels: [Area.Addition], labels: [Area.Addition],
            problemType: 'ArithmeticPairProblem', schema: {},
            spec: {generatorId: 'demo', generalLabels: [Area.Addition],
                ...(role === 'generator' ? {inferredLabels: [{produces: [output], infer}]} : {})},
            module: {id: 'demo', relativePath: 'demo', absolutePath: generatorDir, category: null}
        };
        const view = {
            viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution],
            supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem', schema: {},
            spec: {viewId: 'demo-view', generalLabels: [Ability.ProcedureExecution],
                ...(role === 'view' ? {inferredLabels: [{produces: [output], infer}]} : {})},
            module: {id: 'demo-view', relativePath: 'demo-view', absolutePath: viewDir, category: null}
        };
        const specPath = role === 'generator' ? 'src/generators/demo/spec.ts' : 'src/visuals/views/demo-view/spec.ts';
        const helperImport = role === 'generator' ? '../../lib/inference-helper.ts' : '../../../lib/inference-helper.ts';
        const ownerNode = role === 'generator' ? 'generator:demo' : 'view:demo-view';
        const capabilityNode = role === 'generator' ? 'generator-capability:demo' : 'view-capability:demo-view';
        const options = {projectRoot, specName: 'ccss', targets: [target],
            generators: [generator], views: [view], rendererEnvironment: 'canonical'};
        const build = () => buildGenerationGraph(options);
        try {
            write('package.json', JSON.stringify({dependencies: {'edugraph-ts': dependency}}));
            write('package-lock.json', JSON.stringify({packages: {'node_modules/edugraph-ts': {
                version: '1.0.0', resolved: dependency, integrity: 'sha512-v1'}}}));
            write('src/generators/demo/spec.ts', 'export const spec = {};');
            write('src/generators/demo/generator.ts', 'export const generator = {};');
            write('src/visuals/views/demo-view/spec.ts', 'export const spec = {};');
            write('src/visuals/views/demo-view/view.tsx', 'export const view = {};');
            write(specPath, `export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer: () => []}]};`);
            const initial = build();
            const tuple = matchTargets([target], [generator], [view]).tuples[0];
            expect(tuple).toBeDefined();
            expect(matchTargets([{...target, labels: [...target.labels, output]}], [generator], [view]).tuples).toEqual([]);
            expect(initial.nodes[ownerNode].dependencies).toContain('ontology:MultipleDigitLargestOperand');
            expect(initial.nodes[capabilityNode].dependencies).not.toContain('ontology:MultipleDigitLargestOperand');
            expect(tuple.plan.generatorLabels).not.toContain(output);
            expect(tuple.plan.viewLabels).not.toContain(output);

            write(specPath, `export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer: () => [${JSON.stringify(output)}]}]};`);
            const lambdaChanged = build();
            expect(renderDependencies(lambdaChanged)(tuple)).not.toBe(renderDependencies(initial)(tuple));
            expect(lambdaChanged.matching_index!.generation_plans_by_target)
                .toEqual(initial.matching_index!.generation_plans_by_target);

            write('src/lib/inference-helper.ts', `export const infer = () => [];`);
            write(specPath, `import {infer} from '${helperImport}'; export const spec = {inferredLabels: [{produces: [${JSON.stringify(output)}], infer}]};`);
            const imported = build();
            expect(imported.nodes[ownerNode].dependencies).toContain('source:src/lib/inference-helper.ts');
            write('src/lib/inference-helper.ts', `export const infer = () => [${JSON.stringify(output)}];`);
            const helperChanged = build();
            expect(renderDependencies(helperChanged)(tuple)).not.toBe(renderDependencies(imported)(tuple));

            const ontologyChanged = structuredClone(helperChanged);
            ontologyChanged.nodes['ontology:MultipleDigitLargestOperand'].input_hash = 'changed-output-eligibility';
            expect(renderDependencies(ontologyChanged)(tuple)).not.toBe(renderDependencies(helperChanged)(tuple));

            const ownerSpec = role === 'generator' ? generator.spec : view.spec;
            ownerSpec.inferredLabels = [{produces: [replacement], infer}];
            const outputsChanged = build();
            expect(renderDependencies(outputsChanged)(tuple)).not.toBe(renderDependencies(helperChanged)(tuple));
            expect(outputsChanged.nodes[ownerNode].dependencies).toContain('ontology:SingleDigitLargestOperand');
            expect(outputsChanged.nodes[ownerNode].dependencies).not.toContain('ontology:MultipleDigitLargestOperand');
            expect(outputsChanged.nodes[capabilityNode]).toEqual(helperChanged.nodes[capabilityNode]);
            expect(outputsChanged.matching_index!.generation_plans_by_target)
                .toEqual(helperChanged.matching_index!.generation_plans_by_target);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });

    it('records the canonical source graph and hashes overlapping inputs once', async () => {
        const projectRoot = project();
        const generatorDir = resolve(projectRoot, 'src', 'generators', 'demo');
        const viewDir = resolve(projectRoot, 'src', 'visuals', 'views', 'demo-view');
        mkdirSync(generatorDir, {recursive: true});
        mkdirSync(viewDir, {recursive: true});
        mkdirSync(resolve(projectRoot, 'src', 'validation', 'vqa'), {recursive: true});
        mkdirSync(resolve(projectRoot, 'src', 'lib'), {recursive: true});
        const ontologyDependency = 'https://example.test/ontology-v1.tgz';
        writeFileSync(resolve(projectRoot, 'package.json'), JSON.stringify({
            dependencies: {'edugraph-ts': ontologyDependency}
        }));
        writeFileSync(resolve(projectRoot, 'package-lock.json'), JSON.stringify({
            packages: {
                'node_modules/edugraph-ts': {
                    version: '1.0.0',
                    resolved: ontologyDependency,
                    integrity: 'sha512-v1'
                }
            }
        }));
        writeFileSync(resolve(generatorDir, 'spec.ts'), 'generator-source');
        writeFileSync(resolve(viewDir, 'spec.ts'), 'view-source');
        writeFileSync(resolve(viewDir, 'checklist.md'), 'leaf-checklist');
        writeFileSync(
            resolve(projectRoot, 'src', 'validation', 'vqa', 'system-instruction.md'),
            'validation policy'
        );
        writeFileSync(resolve(projectRoot, 'src', 'lib', 'vqa-policy.ts'), 'policy code');
        mkdirSync(resolve(projectRoot, 'src', 'visuals', 'views'), {recursive: true});
        writeFileSync(resolve(projectRoot, 'src', 'visuals', 'views', 'checklist.md'), 'root-checklist');
        const generator = {
            generatorId: 'demo',
            generalLabels: ['http://edugraph.io/edu/Addition'],
            labels: ['http://edugraph.io/edu/Addition'],
            problemType: 'ArithmeticPairProblem',
            module: {
                id: 'demo',
                relativePath: 'demo',
                absolutePath: generatorDir,
                category: null
            },
            spec: {},
            generator: {}
        } as any;
        const view = {
            viewId: 'demo-view',
            generalLabels: ['http://edugraph.io/edu/ProcedureExecution'],
            supportedLabels: ['http://edugraph.io/edu/ProcedureExecution'],
            problemType: 'ArithmeticPairProblem',
            module: {
                id: 'demo-view',
                relativePath: 'demo-view',
                absolutePath: viewDir,
                category: null
            },
            spec: {},
            schema: {}
        } as any;
        const target = {
            id: 'target',
            labels: [
                'http://edugraph.io/edu/Addition',
                'http://edugraph.io/edu/ProcedureExecution'
            ]
        };

        try {
            const tuples = matchTargets([target], [generator], [view]).tuples;
            const graphInput = {
                projectRoot,
                specName: 'ccss',
                targets: [target],
                generators: [generator],
                views: [view],
                rendererEnvironment: 'canonical',
                tuples
            };
            const sourceIndex = new SourceContentIndex(projectRoot);
            const graph = buildGenerationGraph({...graphInput, sourceIndex});
            await expect(JSON.stringify(graph, null, 2) + '\n')
                .toMatchFileSnapshot('./fixtures/dataset-manifest.graph.json');
            expect(sourceIndex.stats().files_read).toBe(2);
            const conflict = {...target, explanation: 'Conflicting target with the same ID'};
            expect(() => buildGenerationGraph({...graphInput, targets: [target, conflict]}))
                .toThrow('Conflicting definitions for dependency node target:ccss:target');
            expect(graph.matching_index!.generation_plans_by_target.target['demo#demo-view']).toEqual(tuples[0].plan);

            const second = {...target, id: 'target-2'};
            const targets = [target, second];
            const full = matchTargets(targets, [generator], [view]).tuples;
            expect(buildGenerationGraph({...graphInput, targets, tuples: full})).toEqual(
                buildGenerationGraph({...graphInput, targets, tuples: [...full].reverse()})
            );

            writeFileSync(resolve(viewDir, 'checklist.md'), 'changed-leaf-checklist');
            writeFileSync(resolve(projectRoot, 'src/validation/vqa/system-instruction.md'), 'changed validation policy');
            expect(buildGenerationGraph(graphInput)).toEqual(graph);

            const variantGenerator = {...generator,
                schema: {numberKind: [Scope.IntegerNumbers, Scope.FractionNumbers]},
                labels: [...generator.labels, Scope.IntegerNumbers, Scope.FractionNumbers]};
            const wholeView = {...view, spec: {compatibility: [{id: 'whole-only',
                dependencies: [{scope: 'generator', label: Scope.IntegerNumbers}, {scope: 'target', label: Scope.SingleFrameOfReference}],
                predicate: (labels: {has(scope: 'generator', label: string): boolean}) => labels.has('generator', Scope.IntegerNumbers)}]}};
            const options = {projectRoot, specName: 'ccss', targets: [target], generators: [variantGenerator],
                rendererEnvironment: 'canonical'};
            const broad = buildGenerationGraph({...options, views: [view]});
            const narrow = buildGenerationGraph({...options, views: [wholeView]});
            const matchNodeId = 'match:ccss:target#demo#demo-view';
            expect(broad.nodes[matchNodeId].input_hash).not.toBe(narrow.nodes[matchNodeId].input_hash);
            expect(narrow.nodes['view-capability:demo-view'].dependencies).toContain('ontology:SingleFrameOfReference');
            const changedOntology = structuredClone(narrow);
            changedOntology.nodes['ontology:SingleFrameOfReference'].input_hash = 'changed-query-semantics';
            const tuple = matchTargets([target], [variantGenerator], [wholeView]).tuples[0];
            expect(renderDependencies(narrow)(tuple)).not.toBe(renderDependencies(changedOntology)(tuple));

            const helper = resolve(projectRoot, 'src/lib/spec-helper.ts');
            const types = resolve(projectRoot, 'src/lib/spec-types.ts');
            writeFileSync(helper, 'export const allowed = true;');
            writeFileSync(types, 'export interface SpecShape {allowed: boolean}');
            writeFileSync(resolve(generatorDir, 'spec.ts'), [
                "import {allowed} from '../../lib/spec-helper.ts';",
                "import type {SpecShape} from '../../lib/spec-types.ts';",
                'export const spec: SpecShape = {allowed};'
            ].join('\n'));
            writeFileSync(resolve(viewDir, 'view.tsx'), 'export const render = 1;\n');
            const sourceBaseline = buildGenerationGraph(graphInput);
            writeFileSync(resolve(viewDir, 'view.tsx'), 'export const render = 1;\r\n');
            expect(buildGenerationGraph(graphInput)).toEqual(sourceBaseline);
            expect(sourceBaseline.nodes['generator-capability:demo'].dependencies).toContain('source:src/lib/spec-helper.ts');
            expect(sourceBaseline.nodes['source:src/lib/spec-types.ts']).toBeUndefined();
            writeFileSync(types, 'export interface SpecShape {allowed: boolean; details?: string}');
            expect(buildGenerationGraph(graphInput)).toEqual(sourceBaseline);
            writeFileSync(helper, 'export const allowed = false;');
            const helperChanged = buildGenerationGraph(graphInput);
            expect(renderDependencies(helperChanged)(tuples[0])).not.toBe(renderDependencies(sourceBaseline)(tuples[0]));
            writeFileSync(resolve(viewDir, 'view.tsx'), 'export const render = 2;');
            const rendererChanged = buildGenerationGraph(graphInput);
            expect(renderDependencies(rendererChanged)(tuples[0])).not.toBe(renderDependencies(helperChanged)(tuples[0]));
            expect(rendererChanged.nodes['view-capability:demo-view']).toEqual(helperChanged.nodes['view-capability:demo-view']);
            expect(rendererChanged.nodes[matchNodeId]).toEqual(helperChanged.nodes[matchNodeId]);
        } finally {
            rmSync(projectRoot, {recursive: true, force: true});
        }
    });
});
