import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';
import {conversionRatioRangeProfiles, turnAngleRange} from './numeric-domain.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-ratio-relations',
    generalLabels: [Area.UnitConversion, Scope.MultipleFramesOfReference, Area.RatioEquivalence,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};
const standardProfiles = conversionRatioRangeProfiles.map(({labels, range}) => ({
    labels: [...labels, Scope.RationalNumbers], range
}));
const standardChoices = standardProfiles.map(profile => profile.labels);
const angleContext = [Area.Angle, Scope.DegreeScale];
const angleLabels = [...angleContext, Scope.ProperFractions, Scope.NumbersSmaller1000];
const rangeChoices = [...standardChoices, angleLabels];
export const MeasurementRatioRelationsGeneratorSchema = {
    range: [[...new Set(rangeChoices.flat())], withLabelChoices(selectExactLabelSetMap(
        [...standardProfiles.map(profile => [profile.labels, profile.range] as const), [angleLabels, turnAngleRange]]
    ), {kind: 'alternatives', alternatives: rangeChoices, relation: 'capability', weights: rangeChoices.map(() => 1),
        restrictions: [{whenNone: angleContext, alternatives: standardChoices}]
    }), rangeChoices]
} as const;
export type MeasurementRatioRelationsGeneratorConfig = ConfigFromSchema<typeof MeasurementRatioRelationsGeneratorSchema>;
