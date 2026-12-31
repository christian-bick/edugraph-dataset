import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import type {MeasurementSetupProblem} from '../../../types/problems.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-setups',
    generalLabels: [Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives]
};

const profiles = [
    [[Area.MeasuringLength, Scope.PhysicalRuler, Scope.CentimeterScale, Scope.NumbersWithZero, Scope.NumbersSmaller20], 'ruler'],
    [[Area.MeasuringLength, Scope.Tapemeter, Scope.CentimeterScale, Scope.NumbersWithZero, Scope.NumbersSmaller100], 'tape'],
    [[Area.MeasuringTime, Scope.DigitalClock, Scope.MinuteIntervals, Scope.NumbersWithoutZero, Scope.NumbersLarger5, Scope.NumbersSmaller100], 'digital-clock'],
    [[Area.MeasuringWeight, Scope.DigitalScale, Scope.GramScale, Scope.NumbersWithZero, Scope.NumbersSmaller1000], 'digital-scale'],
    [[Area.MeasuringVolume, Scope.LiquidVolumes, Scope.LiterScale, Scope.MeasurementTool, Scope.NumbersWithZero, Scope.NumbersSmaller10], 'measuring-jug']
] as const satisfies readonly (readonly [readonly string[], MeasurementSetupProblem['instrument']])[];

const choices = profiles.map(([labels]) => labels);
export const MeasurementSetupsGeneratorSchema = {
    instrument: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type MeasurementSetupsGeneratorConfig = ConfigFromSchema<typeof MeasurementSetupsGeneratorSchema>;
