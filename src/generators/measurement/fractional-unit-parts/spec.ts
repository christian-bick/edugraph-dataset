import {Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {FractionalUnitPartsProblem, FractionalUnitWhole} from '../../../types/problems.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fractional-unit-parts',
    generalLabels: [Scope.EqualShares, Scope.NumbersSmaller5, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10]
};

const units = [
    [[Scope.MeterScale], 'metre'],
    [[Scope.HourIntervals], 'hour'],
    [[Scope.VolumeMeasurement, Scope.LiquidVolumes, Scope.LiterScale], 'litre']
] as const satisfies readonly (readonly [readonly string[], FractionalUnitWhole])[];

const fractions = [
    [[Scope.UnitFractions, Scope.HalfFractions], {numerator: 1, denominator: 2}],
    [[Scope.UnitFractions, Scope.QuarterFractions], {numerator: 1, denominator: 4}],
    [[Scope.NonUnitFractions, Scope.QuarterFractions], {numerator: 3, denominator: 4}]
] as const satisfies readonly (readonly [readonly string[], FractionalUnitPartsProblem['fraction']])[];

const unitChoices = units.map(([labels]) => labels);
const fractionChoices = fractions.map(([labels]) => labels);
export const FractionalUnitPartsGeneratorSchema = {
    unit: [[...new Set(unitChoices.flat())], selectExactLabelSetMap(units), unitChoices],
    fraction: [[...new Set(fractionChoices.flat())], selectExactLabelSetMap(fractions), fractionChoices]
} as const;

export type FractionalUnitPartsGeneratorConfig = ConfigFromSchema<typeof FractionalUnitPartsGeneratorSchema>;
