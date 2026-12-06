import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Scope.RationalNumbers, Scope.NumbersWithNegatives], 'small'],
    [[Scope.IntegerNumbers, Scope.NumbersWithoutNegatives], 'large']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'scientific-measurements',
    generalLabels: [Area.UnitScaleRelation, Area.UnitConversion, Scope.NumbersWithZero]
};
export const ScientificMeasurementsGeneratorSchema = {
    profile: [[Scope.RationalNumbers, Scope.IntegerNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives],
        selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type ScientificMeasurementsGeneratorConfig = ConfigFromSchema<typeof ScientificMeasurementsGeneratorSchema>;
