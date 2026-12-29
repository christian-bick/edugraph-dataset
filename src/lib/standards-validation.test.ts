import {beforeEach, describe, expect, it, vi} from 'vitest';
import {Area, Ability, Scope} from 'edugraph-ts';
import {normalizeAndValidateSpec} from './spec-validator.ts';
import {loadSpecTodos} from './spec-catalog.ts';
import {validateStandardContracts} from './standards-validation.ts';
import * as ontology from './ontology.ts';
import * as dependencyAudit from './label-dependency-audit.ts';
import * as dependencyCoverage from './label-dependency-coverage.ts';
import {ontologyNeutral, selectExactLabelSetMap} from './resolvers.ts';
import {matchTargets} from './matching.ts';

vi.mock('./spec-validator.ts', () => ({normalizeAndValidateSpec: vi.fn()}));
vi.mock('./spec-catalog.ts', async importOriginal => ({...await importOriginal<object>(), loadSpecTodos: vi.fn()}));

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
    it.each(['target', 'capability', 'ontology'])('rematches a changed %s with both reused and fresh inputs', async change => {
        const inputs = {
            target: {id: 'notation', labels: [Area.NumberNotation, Ability.ProcedureExecution]},
            generator: {generatorId: 'math', labels: [Area.DigitNotation], problemType: 'ArithmeticPairProblem'},
            view: {viewId: 'question', supportedLabels: [Ability.ProcedureExecution], problemType: 'ArithmeticPairProblem'}
        };
        const run = async ({target, generator, view}: typeof inputs) => {
            vi.mocked(normalizeAndValidateSpec).mockResolvedValue({targets: [target], errors: [], warnings: [],
                stats: {totalTargets: 1, uniqueTargets: 1, deduplicatedCount: 0}, equivalences: []});
            return validateStandardContracts('ccss', [generator] as never, [view] as never);
        };
        expect((await run(inputs)).errors).toEqual([]);
        const ancestors = ontology.getCapabilityAncestors;
        const lookup = vi.spyOn(ontology, 'getCapabilityAncestors');
        try {
            if (change === 'target') inputs.target.labels[0] = Area.Subtraction;
            if (change === 'capability') inputs.generator.labels[0] = Area.Subtraction;
            if (change === 'ontology') {
                // Remove only the specialization used to index the original pair.
                lookup.mockImplementation(label => label === Area.DigitNotation
                    ? new Set([...ancestors(label)].filter(item => item !== Area.NumberNotation))
                    : ancestors(label));
            }
            const repeated = await run(inputs);
            expect(await run(structuredClone(inputs))).toEqual(repeated);
            expect(repeated.errors).toEqual(['TSPEC-9 ccss:notation: active target has no compatible generator/view path.']);
        } finally {lookup.mockRestore();}
    });
});
