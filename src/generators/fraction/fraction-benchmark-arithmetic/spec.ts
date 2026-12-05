import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {benchmarkProfiles as profiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-benchmark-arithmetic',
    generalLabels: [Area.FractionReferenceComparison, Scope.SingleFrameOfReference, Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller5, Scope.TwoOperands]
};

export const FractionBenchmarkArithmeticGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(({labels, value, mass}) => [labels, value, mass] as const), {
            restrictions: [
                {whenNone: [Area.NumericApproximation], alternatives: profiles.filter(profile => profile.value.approximationModel === 'bounds-only').map(profile => profile.labels)},
                {whenAll: [Scope.CommonDenominator], alternatives: profiles.filter(profile => profile.commonDenominator).map(profile => profile.labels)},
                {whenAll: [Scope.RelatedFractions], alternatives: profiles.filter(profile => profile.related).map(profile => profile.labels)}
            ]
        }), profiles.map(profile => profile.labels)]
} as const;

export type FractionBenchmarkArithmeticGeneratorConfig = ConfigFromSchema<typeof FractionBenchmarkArithmeticGeneratorSchema>;
