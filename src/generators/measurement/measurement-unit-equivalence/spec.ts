import {Area, Scope} from 'edugraph-ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {exactResolver, type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {createUnitEquivalenceProfileWithPairs} from '../unit-equivalence-profile.ts';

const ranges = [
    [[Scope.NumbersSmaller100], createCanonicalNumericRange(100)],
    [[Scope.NumbersSmaller120], createCanonicalNumericRange(120)],
    [[Scope.NumbersSmaller1000], createCanonicalNumericRange(1000)],
    [[Scope.NumbersSmaller10000], createCanonicalNumericRange(10000)]
] as const;
const euroLabels = [Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination] as const;
const [measurementLabels, resolveMeasurementPair, measurementFallbacks] = measurementConversionUnitPairSchema;
const pairLabels = [...measurementLabels, ...euroLabels];
const resolvePair = withLabelChoices(exactResolver((labels: string[]) => {
    if (!euroLabels.some(label => labels.includes(label))) return resolveMeasurementPair(labels);
    return euroLabels.every(label => labels.includes(label)) && !measurementLabels.some(label => labels.includes(label))
        ? 'euro-cent' as const : undefined;
}), {kind: 'alternatives', relation: 'exact', alternatives: [...measurementFallbacks, euroLabels]});

const profile = createUnitEquivalenceProfileWithPairs('single', ranges, [pairLabels, resolvePair]);

export const spec: GeneratorSpec = {
    generatorId: 'measurement-unit-equivalence',
    generalLabels: [Area.UnitScaleRelation, Scope.MultipleFramesOfReference, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero],
    compatibility: [generatorLabelRule('unit-equality-range-pair', profile.contextLabels, profile.permits)]
};
export const MeasurementUnitEquivalenceGeneratorSchema = {
    // Money is an explicitly requested denomination relation, never an unnamed measurement fallback.
    unitPair: [pairLabels, profile.resolvePair, measurementFallbacks],
    range: [profile.rangeLabels, profile.resolveRange, profile.rangeChoices]
} as const;
export type MeasurementUnitEquivalenceGeneratorConfig = ConfigFromSchema<typeof MeasurementUnitEquivalenceGeneratorSchema>;
