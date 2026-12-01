import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap} from '../../../lib/resolvers.ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';

// SPEC-12 singleton proof: an explicit unit maps exactly; otherwise the raw fraction
// context selects inches and every other context selects centimeters. No draw is needed.
const resolveUnitScale = registerStaticResolver(exactResolver((labels: string[]): 'cm' | 'in' => {
    const exactScale = selectExactLabelMap([
        [Scope.CentimeterScale, 'cm'],
        [Scope.InchScale, 'in']
    ] as const)(labels);
    if (exactScale) return exactScale;
    return labels.includes(Scope.FractionNumbers) ? 'in' : 'cm';
}));
withLabelChoices(resolveUnitScale, {
    kind: 'alternatives',
    defaults: [
        {whenAll: [Scope.FractionNumbers], labels: [Scope.InchScale]},
        {labels: [Scope.CentimeterScale]}
    ],
    contextLabels: [Scope.FractionNumbers]
});

import {generatorLabelRule} from '../../compatibility-rules.ts';

export const spec: GeneratorSpec<typeof MeasurementDataGeneratorSchema> = {
    generatorId: 'measurement-data',
    compatibility: [generatorLabelRule('single-frame-fractions', [
        Scope.SingleFrameOfReference, Scope.FractionNumbers,
        Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions
    ], selected => !selected(Scope.SingleFrameOfReference)
        || selected(Scope.FractionNumbers)
        || selected(Scope.HalfFractions)
        || selected(Scope.QuarterFractions)
        || selected(Scope.EighthFractions))],
    // SPEC-12: annotation-only enrichment preserves the existing FractionNumbers/default-unit
    // bindings, choice identities and replay. Every noninteger profile has a mixed-value
    // observation, and every admitted projection retains that measurement/answer form.
    inferredLabels: [{produces: [Scope.MixedNumbers], infer: config =>
        config.numberKind === 'integer' ? [] : [Scope.MixedNumbers]}],
    generalLabels: [Area.StatisticalVariable]
};

export const MeasurementDataGeneratorSchema = {
    numberKind: [[
        Scope.IntegerNumbers, Scope.FractionNumbers,
        Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions
    ], selectExactLabelMap([
        [Scope.IntegerNumbers, 'integer'],
        [Scope.FractionNumbers, 'fraction'],
        [Scope.HalfFractions, 'half'],
        [Scope.QuarterFractions, 'quarter'],
        [Scope.EighthFractions, 'eighth']
    ] as const), [[Scope.IntegerNumbers], [Scope.FractionNumbers]]],
    unitScale: [
        [Scope.CentimeterScale, Scope.InchScale],
        resolveUnitScale,
        [[Scope.CentimeterScale], [Scope.InchScale]]
    ],
    useSingleFrame: [[Scope.SingleFrameOfReference], hasLabel(Scope.SingleFrameOfReference)]
} as const;
export type MeasurementDataGeneratorConfig = ConfigFromSchema<typeof MeasurementDataGeneratorSchema>;
