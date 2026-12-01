import {describe, expect, it} from 'vitest';
import type {ConfigSchema} from '../types/schema.ts';
import {Ability, Area, Scope} from 'edugraph-ts/generated';
import {FractionArithmeticGenerator} from '../generators/fraction/fraction-arithmetic/generator.ts';
import {spec as generatorSpec} from '../generators/fraction/fraction-arithmetic/spec.ts';
import {spec as viewSpec, FractionsOperationModelViewSchema as viewSchema}
    from '../visuals/views/fractions/fractions-operation-model/spec.ts';
import {planCompatibility} from './compatibility.ts';
import {normalizeSchemaChoices} from './schema-choices.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from './planned-generation.ts';
import {resolvePairCapabilities, buildProblem} from './generation.ts';
import {extractConfig, generateWithLabels} from './utils.ts';
import {assertResolvedTargetCoverage} from './label-contracts.ts';
import {finalizeAnnotationLabels} from './final-annotations.ts';
import {getRandomState, setRandomState, setSeed} from './random.ts';

const generator = new FractionArithmeticGenerator();
const requested = [Area.Addition, Scope.FractionNumbers, Scope.ProperFractions,
    Scope.CommonDenominator, Scope.NumbersSmaller10, Ability.ProcedureExecution];

describe('fraction final annotations preserve the mathematical task', () => {
    it('finalizes the direct pair only after raw choices have selected fraction arithmetic', () => {
        setSeed(19);
        const raw = extractConfig<ConfigSchema>(generator.schema, requested, {spec: generatorSpec, owner: 'generator'});
        expect(raw.config.task).toBe('fraction-operation');
        expect(raw.resolvedLabels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
        const config = structuredClone(raw.config), bindings = [...raw.resolvedLabels];
        setSeed(19);
        const stub = generateWithLabels(generator, requested, generatorSpec)!;
        const pair = resolvePairCapabilities({targetLabels: requested,
            generatorGeneralLabels: generatorSpec.generalLabels, generatorResolvedLabels: stub.labels,
            generatorSpec, generatorSchema: generator.schema, viewGeneralLabels: viewSpec.generalLabels,
            viewSchema, viewSpec, seed: 19});
        expect(pair.labels).not.toContain(Scope.FractionNumbers);
        expect(pair.labels).toContain(Scope.ProperFractions);
        expect(() => assertResolvedTargetCoverage(pair.labels, requested, 'direct-fraction')).not.toThrow();
        expect(stub.labels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
        expect(raw.config).toEqual(config);
        expect(raw.resolvedLabels).toEqual(bindings);
        const problem = buildProblem({stub, type: generator.type, labels: pair.labels});
        expect(problem.data).toBe(stub.data);
        expect(problem.labels).toEqual(pair.labels);
        setSeed(19);
        expect(generateWithLabels(generator, requested, generatorSpec)).toEqual(stub);
    });

    it('retains the native plan, owner labels, replay receipt, draw and random continuation', () => {
        const result = planCompatibility({identity: {targetId: 'fraction-finalization',
            generatorId: 'fraction-arithmetic', viewId: viewSpec.viewId}, targetLabels: requested,
            generatorLabels: generatorSpec.generalLabels, viewLabels: viewSpec.generalLabels,
            fields: [...normalizeSchemaChoices(generator.schema, requested, 'generator'),
                ...normalizeSchemaChoices(viewSchema, requested, 'view')],
            generatorRules: generatorSpec.compatibility, viewRules: viewSpec.compatibility});
        if (!result.supported) throw new Error(result.reason);
        const plan = result.plan, before = structuredClone(plan);
        const input = {generator, generatorSpec, viewSpec, viewSchema, plan, seed: 19, attempt: 1,
            sampleKey: 'fraction-finalization#fraction-arithmetic#fractions-operation-model#train#question#inst:0'};
        const resolved = resolvePlannedConfigurations({...input, generatorSchema: generator.schema});
        expect(resolved.generatorConfig.task).toBe('fraction-operation');
        expect(resolved.generatorLabels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
        setRandomState(resolved.generatorRandomState);
        const expected = generator.generate(resolved.generatorConfig as never);
        const continuation = getRandomState();
        const draw = generatePlannedDraw(input);
        expect(draw.stub?.data).toEqual(expected?.data);
        expect(getRandomState()).toBe(continuation);
        expect(draw.stub?.labels).toEqual(resolved.generatorLabels);
        expect(draw.view).toEqual(resolved.view);
        expect(draw.replay).toEqual(resolved.replay);
        expect(draw.labels).toEqual(finalizeAnnotationLabels([
            ...plan.generatorLabels, ...resolved.generatorLabels, ...plan.viewLabels, ...resolved.view.labels]));
        expect(draw.labels).not.toContain(Scope.FractionNumbers);
        expect(() => assertResolvedTargetCoverage(draw.labels, requested, 'planned-fraction')).not.toThrow();
        expect(generatePlannedDraw({...input, replay: JSON.parse(JSON.stringify(draw.replay))})).toEqual(draw);
        expect(plan).toEqual(before);
    });
});
