import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {hasLabel, selectExactLabelMap} from '../../lib/resolvers.ts';
import {planModelCompatibility, type GeneratorChoiceModel, type ViewChoiceModel} from '../../lib/model-compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../lib/label-dependency-audit.ts';
import {resolveSchemaChoices} from '../../lib/schema-choices.ts';
import type {GenerationPlan} from '../../types/compatibility.ts';
import type {ConfigSchema} from '../../types/schema.ts';
import {MeasurementDataGeneratorSchema, spec as dataSpec} from './measurement-data/spec.ts';
import {MeasurementLinePlotProblemsGeneratorSchema, spec as arithmeticSpec} from './measurement-line-plot-problems/spec.ts';
import {MeasurementLinePlotViewSchema, spec as plotSpec} from '../../visuals/views/data/measurement-line-plot/spec.ts';

// Frozen pre-profile declarations: refinement must preserve their conditional coarse law.
const kinds = [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions] as const;
const oldDataSchema = {
    numberKind: [kinds, selectExactLabelMap([[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction'],
        [Scope.HalfFractions, 'half'], [Scope.QuarterFractions, 'quarter'], [Scope.EighthFractions, 'eighth']] as const),
        [[Scope.IntegerNumbers], [Scope.FractionNumbers]]],
    unitScale: MeasurementDataGeneratorSchema.unitScale,
    useSingleFrame: [[Scope.SingleFrameOfReference], hasLabel(Scope.SingleFrameOfReference)]
} as const;
const oldData: GeneratorChoiceModel = {generatorId: 'measurement-data', generalLabels: [Area.StatisticalVariable],
    schema: oldDataSchema, spec: {generatorId: 'measurement-data', generalLabels: [Area.StatisticalVariable], compatibility: [{
        id: 'old-single-frame', dependencies: [Scope.SingleFrameOfReference, ...kinds].map(label => ({scope: 'generator' as const, label})),
        predicate: labels => !labels.exact('generator', Scope.SingleFrameOfReference)
            || kinds.slice(1).some(label => labels.exact('generator', label))
    }]}};
const oldView: ViewChoiceModel = {viewId: plotSpec.viewId, generalLabels: plotSpec.generalLabels, schema: MeasurementLinePlotViewSchema,
    spec: {...plotSpec, compatibility: [{id: 'old-whole-unit-step', dependencies: [
        {scope: 'view', label: Scope.StepsOf1}, {scope: 'generator', label: Scope.IntegerNumbers}],
        predicate: labels => !labels.exact('view', Scope.StepsOf1) || labels.exact('generator', Scope.IntegerNumbers)}]}};
const newData: GeneratorChoiceModel = {...dataSpec, schema: MeasurementDataGeneratorSchema, spec: dataSpec};
const newView: ViewChoiceModel = {...plotSpec, schema: MeasurementLinePlotViewSchema, spec: plotSpec};
const denominatorLabels = [Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions] as const;
const operationLabels = [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division] as const;
const oldArithmeticSchema = {
    denominator: [denominatorLabels, selectExactLabelMap([[Scope.HalfFractions, 2], [Scope.QuarterFractions, 4], [Scope.EighthFractions, 8]] as const)],
    operation: [operationLabels, selectExactLabelMap([[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction'],
        [Area.Multiplication, 'multiplication'], [Area.Division, 'division']] as const)]
} as const;
const oldArithmetic: GeneratorChoiceModel = {generatorId: arithmeticSpec.generatorId, generalLabels: arithmeticSpec.generalLabels,
    schema: oldArithmeticSchema, spec: {generatorId: arithmeticSpec.generatorId, generalLabels: arithmeticSpec.generalLabels}};
const newArithmetic: GeneratorChoiceModel = {...arithmeticSpec, schema: MeasurementLinePlotProblemsGeneratorSchema, spec: arithmeticSpec};
const emptyView: ViewChoiceModel = {viewId: 'test', generalLabels: [], schema: {}, spec: {viewId: 'test', generalLabels: []}};

function coarseLaw(plan: GenerationPlan, schema: ConfigSchema, project: (config: any) => unknown): Map<string, number> {
    const result = new Map<string, number>();
    const selections = enumerateDependencyAuditSelections(plan);
    expect(selections.status).toBe('complete');
    for (const selection of selections.selections) {
        let mass = 1;
        const binding: Record<string, readonly string[]> = {};
        for (const choice of selection.choices) {
            const alternative = plan.domains.find(domain => domain.owner === choice.owner && domain.field === choice.field)!
                .alternatives.find(option => option.id === choice.alternativeId)!;
            mass *= alternative.weight ?? 1;
            if (choice.owner === 'generator') binding[choice.field] = alternative.labels;
        }
        const key = JSON.stringify(project(resolveSchemaChoices(schema, plan.targetLabels, binding).config));
        result.set(key, (result.get(key) ?? 0) + mass);
    }
    const total = [...result.values()].reduce((a, b) => a + b, 0);
    return new Map([...result].map(([key, mass]) => [key, mass / total]));
}
function compare(labels: string[], oldGenerator: GeneratorChoiceModel, newGenerator: GeneratorChoiceModel,
    beforeView: ViewChoiceModel, afterView: ViewChoiceModel, project: (config: any) => unknown): void {
    const old = planModelCompatibility({id: 'coarse-law', labels}, oldGenerator, beforeView);
    const current = planModelCompatibility({id: 'coarse-law', labels}, newGenerator, afterView);
    expect(current.supported, labels.join(',')).toBe(old.supported);
    if (!old.supported || !current.supported) return;
    const expected = coarseLaw(old.plan, oldGenerator.schema!, config => config);
    const actual = coarseLaw(current.plan, newGenerator.schema!, project);
    expect([...actual.keys()].sort()).toEqual([...expected.keys()].sort());
    for (const [key, mass] of expected) expect(actual.get(key), key).toBeCloseTo(mass, 12);
}

describe('measurement profile preservation of old admitted context probability', () => {
    it('compares every partial number/frame/unit/step request against the pre-profile data planner', () => {
        for (const kind of [undefined, ...kinds]) for (const single of [false, true]) {
            for (const unit of [undefined, Scope.InchScale, Scope.CentimeterScale]) for (const step of [false, true]) {
                const labels = [...(kind ? [kind] : []), ...(single ? [Scope.SingleFrameOfReference] : []),
                    ...(unit ? [unit] : []), ...(step ? [Scope.StepsOf1] : [])];
                compare(labels, oldData, newData, oldView, newView, config => ({numberKind: config.numberProfile.kind,
                    unitScale: config.unitScale, useSingleFrame: config.useSingleFrame}));
            }
        }
    });
    it('compares every partial denominator/operation request against the pre-profile arithmetic planner', () => {
        for (const denominator of [undefined, ...denominatorLabels]) for (const operation of [undefined, ...operationLabels]) {
            compare([...(denominator ? [denominator] : []), ...(operation ? [operation] : [])], oldArithmetic, newArithmetic,
                emptyView, emptyView, config => ({denominator: config.numberProfile.denominator, operation: config.numberProfile.operation}));
        }
    });
});
