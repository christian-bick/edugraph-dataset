import {beforeEach, describe, expect, it, vi} from 'vitest';
import {Area, Ability, Scope} from 'edugraph-ts';
import {normalizeAndValidateSpec} from './spec-validator.ts';
import {loadSpecTodos} from './spec-catalog.ts';
import {validateStandardContracts, readStandardsMatchingGraph} from './standards-validation.ts';
import {readDatasetManifest, datasetOntologyProvenanceHash} from './dataset-manifest.ts';
import {createDependencyGraphSnapshot} from './dependency-planner.ts';
import * as dependencyAudit from './label-dependency-audit.ts';
import * as dependencyCoverage from './label-dependency-coverage.ts';
import {ontologyNeutral, selectExactLabelSetMap} from './resolvers.ts';
import {buildDependencyMatchingIndex, generatorCapabilityInputHash, generatorCapabilityNodeId,
    viewCapabilityInputHash, viewCapabilityNodeId, targetCapabilityInputHash, targetCapabilityNodeId,
    matchingPolicyInputHash, matchingPolicyNodeId, modulePairNodeId, matchTargets} from './matching.ts';

vi.mock('./spec-validator.ts', () => ({normalizeAndValidateSpec: vi.fn()}));
vi.mock('./spec-catalog.ts', async importOriginal => ({...await importOriginal<object>(), loadSpecTodos: vi.fn()}));
vi.mock('./dataset-manifest.ts', () => ({readDatasetManifest: vi.fn(), datasetOntologyProvenanceHash: vi.fn(() => 'current')}));

describe('shared standards checks', () => {
    beforeEach(() => {
        vi.mocked(normalizeAndValidateSpec).mockResolvedValue({targets: [], errors: [], warnings: [],
            stats: {totalTargets: 0, uniqueTargets: 0, deduplicatedCount: 0}, equivalences: []});
        vi.mocked(loadSpecTodos).mockResolvedValue({implementationTodos: [], ontologyTodos: [], beyondScope: []});
    });
    it('rejects unmatched active targets in every standard', async () => {
        for (const name of ['ccss', 'fixture']) {
            const result = await normalizeAndValidateSpec(name);
            result.targets = [{id: 'active', labels: [Area.Addition, Ability.ProcedureExecution]}];
            expect((await validateStandardContracts(name, [], [])).errors.join()).toContain('TSPEC-9');
        }
    });
    it('does not match TODO or beyond-scope exports', async () => {
        vi.mocked(loadSpecTodos).mockResolvedValue({implementationTodos: [{id: 'pending', labels: [Area.Addition, Ability.ProcedureExecution]}],
            ontologyTodos: [{standardId: 'new-ontology'}], beyondScope: [{standardId: 'outside'}]} as never);
        expect((await validateStandardContracts('ccss', [], [])).errors).toEqual([]);
        expect(loadSpecTodos).toHaveBeenCalled();
    });
    it.each([new Error('invalid plan'), 'invalid plan'])('reports selection inspection errors without dropping the target: %s', async issue => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'active', labels: [Area.Addition, Ability.ProcedureExecution]}];
        const spy = vi.spyOn(dependencyAudit, 'enumerateDependencyAuditSelections').mockImplementationOnce(() => {throw issue;});
        try {
            const inspected = await validateStandardContracts('fixture', [{generatorId: 'math', labels: [Area.Addition],
                problemType: 'ArithmeticPairProblem'}] as never, [{viewId: 'question',
                supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'}] as never);
            expect(inspected.errors).toContain('Label dependencies: invalid plan');
            expect(inspected.targets).toHaveLength(1);
        } finally {spy.mockRestore();}
    });

    it('rejects incomplete admitted-selection enumeration', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'active', labels: [Area.Addition, Ability.ProcedureExecution]}];
        const spy = vi.spyOn(dependencyAudit, 'enumerateDependencyAuditSelections').mockReturnValueOnce({
            status: 'limit_exceeded', total: '8192', selections: []});
        try {
            const inspected = await validateStandardContracts('fixture', [{generatorId: 'math', labels: [Area.Addition],
                problemType: 'ArithmeticPairProblem'}] as never, [{viewId: 'question',
                supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'}] as never);
            expect(inspected.errors.join()).toContain('exceed the dependency audit bound');
            expect(inspected.targets).toHaveLength(1);
        } finally {spy.mockRestore();}
    });
    it('leaves pre-draw completeness report-only but rejects annotation conflicts', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'active', labels: [Area.Addition, Ability.ProcedureExecution]}];
        const generator = {generatorId: 'new-producer', labels: [Area.Addition, Scope.IntegerNumbers],
            problemType: 'ArithmeticPairProblem'};
        const view = {viewId: 'new-view', supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'};
        expect((await validateStandardContracts('fixture', [generator] as never, [view] as never)).errors).toEqual([]);
        const conflict = {...generator, labels: [...generator.labels, Scope.NumbersWithZero, Scope.NumbersWithoutZero]};
        expect((await validateStandardContracts('fixture', [conflict] as never, [view] as never)).errors.join())
            .toContain('LD-ZERO-CONFLICT-01/zero');
        expect(result.targets).toHaveLength(1);
    });
    it('validates canonical final annotations while preserving raw fraction and measurement routing bundles', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        const target = {id: 'raw-bundles', labels: [Area.Addition, Scope.FractionNumbers, Ability.ProcedureExecution]};
        result.targets = [target];
        const originalTarget = structuredClone(target);
        const schema = {
            numberKind: [[Scope.FractionNumbers, Scope.ProperFractions], selectExactLabelSetMap([
                [[Scope.FractionNumbers, Scope.ProperFractions], 'fraction']
            ] as const), [[Scope.FractionNumbers, Scope.ProperFractions]]],
            unit: [[Scope.LiquidVolumes, Scope.VolumeMeasurement], selectExactLabelSetMap([
                [[Scope.LiquidVolumes, Scope.VolumeMeasurement], 'liquid']
            ] as const), [[Scope.LiquidVolumes, Scope.VolumeMeasurement]]]
        } as const;
        const generator = {generatorId: 'math', generalLabels: [Area.Addition], schema,
            labels: [Area.Addition, Scope.FractionNumbers, Scope.ProperFractions, Scope.LiquidVolumes, Scope.VolumeMeasurement],
            problemType: 'ArithmeticPairProblem', spec: {generatorId: 'math', generalLabels: [Area.Addition]}};
        const view = {viewId: 'question', generalLabels: [Ability.ProcedureExecution], schema: {},
            supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem',
            spec: {viewId: 'question', generalLabels: [Ability.ProcedureExecution]}};
        const before = matchTargets([target], [generator], [view]).tuples[0]!.plan;
        const raw = dependencyAudit.enumerateDependencyAuditSelections(before).selections[0]!;
        expect(raw.labels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions,
            Scope.VolumeMeasurement, Scope.LiquidVolumes]));
        const gate = vi.spyOn(dependencyCoverage, 'assertLabelDependencyCoverage');
        try {
            expect((await validateStandardContracts('fixture', [generator] as never, [view] as never)).errors).toEqual([]);
            expect(gate).toHaveBeenCalledOnce();
            expect(gate.mock.calls[0]![0]).toMatchObject({kind: 'selection', planHash: before.hash, variantHash: raw.variantHash,
                labels: [Area.Addition, Ability.ProcedureExecution, Scope.ProperFractions, Scope.LiquidVolumes].sort(),
                resolvedAreas: [Area.Addition]});
        } finally {gate.mockRestore();}
        expect(matchTargets([target], [generator], [view]).tuples[0]!.plan).toEqual(before);
        expect(dependencyAudit.enumerateDependencyAuditSelections(before).selections[0]).toEqual(raw);
        expect(target).toEqual(originalTarget);
    });
    it('checks both owners actual inference and retains explicit inferred Area context after projection', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'inferred', labels: [Area.DigitNotation, Ability.ProcedureExecution]}];
        const generator = {generatorId: 'math', generalLabels: [Area.DigitNotation, Scope.NumbersWithoutZero],
            labels: [Area.DigitNotation, Scope.NumbersWithoutZero], schema: {}, problemType: 'ArithmeticPairProblem',
            spec: {generatorId: 'math', generalLabels: [Area.DigitNotation, Scope.NumbersWithoutZero],
                inferredLabels: [{produces: [Area.NumberNotation], infer: () => [Area.NumberNotation]}]}};
        const view = {viewId: 'question', generalLabels: [Ability.ProcedureExecution], schema: {},
            supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem',
            spec: {viewId: 'question', generalLabels: [Ability.ProcedureExecution],
                inferredLabels: [{produces: [Scope.NumbersWithZero], infer: () => [Scope.NumbersWithZero]}]}};
        const gate = vi.spyOn(dependencyCoverage, 'assertLabelDependencyCoverage');
        try {
            expect((await validateStandardContracts('fixture', [generator] as never, [view] as never)).errors.join())
                .toContain('LD-ZERO-CONFLICT-01/zero');
            expect(gate.mock.calls[0]![0]).toMatchObject({
                labels: [Area.DigitNotation, Scope.NumbersWithoutZero, Scope.NumbersWithZero, Ability.ProcedureExecution].sort(),
                resolvedAreas: [Area.DigitNotation, Area.NumberNotation].sort()});
            expect(gate.mock.calls[0]![0].labels).not.toContain(Area.NumberNotation);
        } finally {gate.mockRestore();}
    });
    it('fails pending configuration inference without executing unknown resolvers or trusting advertised outputs', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'pending', labels: [Area.Addition, Ability.ProcedureExecution]}];
        const resolver = vi.fn(() => 1), infer = vi.fn(() => [Scope.NumbersWithoutZero]);
        const generator = {generatorId: 'math', labels: [Area.Addition], generalLabels: [Area.Addition],
            schema: {unknown: ontologyNeutral(resolver)}, problemType: 'ArithmeticPairProblem',
            spec: {generatorId: 'math', generalLabels: [Area.Addition],
                inferredLabels: [{produces: [Scope.NumbersWithoutZero], infer}]}};
        const view = {viewId: 'question', supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'};
        expect((await validateStandardContracts('fixture', [generator] as never, [view] as never)).errors.join())
            .toContain('Configuration inference coverage is pending for generator.unknown');
        expect(resolver).not.toHaveBeenCalled();
        expect(infer).not.toHaveBeenCalled();
    });
    it('rejects invalid actual inference even when its declared outputs would appear valid', async () => {
        const result = await normalizeAndValidateSpec('fixture');
        result.targets = [{id: 'invalid-inference', labels: [Area.Addition, Ability.ProcedureExecution]}];
        const generator = {generatorId: 'math', labels: [Area.Addition], generalLabels: [Area.Addition], schema: {},
            problemType: 'ArithmeticPairProblem', spec: {generatorId: 'math', generalLabels: [Area.Addition],
                inferredLabels: [{produces: [Scope.NumbersWithZero], infer: () => [Scope.NumbersWithoutZero]}]}};
        const view = {viewId: 'question', supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'};
        expect((await validateStandardContracts('fixture', [generator] as never, [view] as never)).errors.join())
            .toContain('returned undeclared label');
    });
    it('enforces label/cardinality errors before matching', async () => {
        const result = await normalizeAndValidateSpec('ccss');
        result.targets = [{id: 'invalid', labels: ['unknown']}];
        expect((await validateStandardContracts('ccss', [], [])).errors).toHaveLength(3);
    });
    it('keeps full and affected results equal when an active target or capability changes', async () => {
        const target = {id: 'addition', labels: [Area.Addition, Ability.ProcedureExecution]};
        const generator = {generatorId: 'math', labels: [Area.Addition], problemType: 'ArithmeticPairProblem'};
        const view = {viewId: 'question', supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'};
        const graph = createDependencyGraphSnapshot([
            {id: matchingPolicyNodeId(), kind: 'matching-policy', input_hash: matchingPolicyInputHash(), dependencies: []},
            {id: targetCapabilityNodeId('ccss', target.id), kind: 'target-capability', input_hash: targetCapabilityInputHash(target), dependencies: []},
            {id: generatorCapabilityNodeId('math'), kind: 'generator-capability', input_hash: generatorCapabilityInputHash(generator), dependencies: []},
            {id: viewCapabilityNodeId('question'), kind: 'view-capability', input_hash: viewCapabilityInputHash(view), dependencies: []},
            {id: modulePairNodeId('math', 'question'), kind: 'module-pair', input_hash: 'pair', dependencies: []}
        ], undefined, buildDependencyMatchingIndex([target], matchTargets([target], [generator], [view]).tuples));
        vi.mocked(readDatasetManifest).mockReturnValue({spec: 'ccss', dependency_graph: graph,
            ontology_provenance_hash: 'current'} as never);
        for (const changedCapability of [false, true]) {
            const targets = changedCapability ? [target] : [target, {id: 'subtraction', labels: [Area.Subtraction, Ability.ProcedureExecution]}];
            const generators = [{...generator, labels: changedCapability ? [Area.Subtraction] : generator.labels}];
            const run = (affected?: string) => {
                vi.mocked(normalizeAndValidateSpec).mockResolvedValue({targets, errors: [], warnings: [],
                    stats: {totalTargets: targets.length, uniqueTargets: targets.length, deduplicatedCount: 0}, equivalences: []});
                return validateStandardContracts('ccss', generators as never, [view] as never, undefined, affected);
            };
            const full = await run();
            expect((await run('.')).errors).toEqual(full.errors);
            expect(full.errors).toHaveLength(1);
        }
    });
    it('uses only a current, complete graph with identical pinned ontology provenance', () => {
        const graph = createDependencyGraphSnapshot([]);
        vi.mocked(readDatasetManifest).mockReturnValue({spec: 'ccss', dependency_graph: graph,
            ontology_provenance_hash: 'current'} as never);
        expect(readStandardsMatchingGraph('.', 'ccss')).toBe(graph);
        expect(readStandardsMatchingGraph('.', 'fixture')).toBeNull();
        vi.mocked(datasetOntologyProvenanceHash).mockReturnValueOnce('changed');
        expect(readStandardsMatchingGraph('.', 'ccss')).toBeNull();
        vi.mocked(readDatasetManifest).mockReturnValue(null);
        expect(readStandardsMatchingGraph('.', 'ccss')).toBeNull();
    });
});
