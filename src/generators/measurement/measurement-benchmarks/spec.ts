import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.MeasuringLength, Scope.MeterScale, Scope.NumbersSmaller20], 'm'],
    [[Area.MeasuringTime, Scope.MinuteIntervals, Scope.NumbersSmaller100], 'min'],
    [[Area.MeasuringWeight, Scope.KilogramScale, Scope.NumbersSmaller20], 'kg'],
    [[Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale, Scope.NumbersSmaller20], 'L']
] as const;
export const spec: GeneratorSpec = {generatorId: 'measurement-benchmarks', generalLabels: [
    Area.Estimation, Scope.DecimalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
]};
export const MeasurementBenchmarksGeneratorSchema = {
    unit: [[...new Set(profiles.flatMap(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type MeasurementBenchmarksGeneratorConfig = ConfigFromSchema<typeof MeasurementBenchmarksGeneratorSchema>;
