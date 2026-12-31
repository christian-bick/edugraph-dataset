import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import type {StandardUnitCategory} from '../../../types/standard-unit-categories.ts';

const categoryProfiles = [
    [[Scope.Euro, Scope.MajorDenomination, Scope.HundredthDenomination], 'price'],
    [[Scope.KilometerScale, Scope.MeterScale, Scope.CentimeterScale], 'length'],
    [[Scope.HourIntervals, Scope.MinuteIntervals, Scope.SecondIntervals], 'duration'],
    [[Scope.LiterScale, Scope.MilliliterScale], 'capacity'],
    [[Scope.KilogramScale, Scope.GramScale], 'mass']
] as const satisfies readonly (readonly [readonly Scope[], StandardUnitCategory])[];
const choices = categoryProfiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'measurement-unit-categories',
    generalLabels: [Area.UnitDimensionality, Scope.IntegerNumbers, Scope.NumbersSmaller10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const MeasurementUnitCategoriesGeneratorSchema = {
    category: [[...new Set(choices.flat())], selectExactLabelSetMap(categoryProfiles), choices]
} as const;
export type MeasurementUnitCategoriesGeneratorConfig = ConfigFromSchema<typeof MeasurementUnitCategoriesGeneratorSchema>;
