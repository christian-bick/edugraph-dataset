import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measured-quantity-sets',
    generalLabels: [
        Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero,
        Scope.NumbersLarger20, Scope.NumbersSmaller100
    ]
};

const units = [
    [[Scope.Euro, Scope.MajorDenomination], 'euro'],
    [[Scope.MeterScale], 'metre'],
    [[Scope.MinuteIntervals], 'minute'],
    [[Scope.KilogramScale], 'kilogram'],
    [[Scope.SquareMeterScale], 'square-metre'],
    [[Scope.CubicMeterScale], 'cubic-metre']
] as const;

export const measuredQuantityProfiles = [
    [[Area.NumericInequality, Scope.Greater], 'greater'],
    [[Area.NumericInequality, Scope.Less], 'less'],
    [[Area.NumericEquality, Scope.Equal], 'equal'],
    [[Area.NumericOrder], 'order']
] as const;

const unitChoices = units.map(([labels]) => labels);
const relationChoices = measuredQuantityProfiles.map(([labels]) => labels);
export const MeasuredQuantitySetsGeneratorSchema = {
    unit: [[...new Set(unitChoices.flat())], selectExactLabelSetMap(units), unitChoices],
    profile: [[...new Set(relationChoices.flat())], selectExactLabelSetMap(measuredQuantityProfiles), relationChoices]
} as const;

export type MeasuredQuantitySetsGeneratorConfig = ConfigFromSchema<typeof MeasuredQuantitySetsGeneratorSchema>;
