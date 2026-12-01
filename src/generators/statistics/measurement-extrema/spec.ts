import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec<typeof MeasurementExtremaGeneratorSchema> = {
    generatorId: 'measurement-extrema',
    // Every required dataset has whole measurements and mixed measurements in halves,
    // quarters and eighths; the assessed eighth-unit increment supplies UnitFractions.
    generalLabels: [Area.StatisticalVariable, Scope.SingleFrameOfReference, Scope.IntegerNumbers,
        Scope.MixedNumbers, Scope.UnitFractions, Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions]
};

export const MeasurementExtremaGeneratorSchema = {
    unitScale: [[Scope.InchScale, Scope.CentimeterScale], selectExactLabelMap([
        [Scope.InchScale, 'in'],
        [Scope.CentimeterScale, 'cm']
    ] as const)],
    operation: [[Area.Addition, Area.Subtraction], selectExactLabelMap([
        [Area.Addition, 'addition'],
        [Area.Subtraction, 'subtraction']
    ] as const)]
} as const;
export type MeasurementExtremaGeneratorConfig = ConfigFromSchema<typeof MeasurementExtremaGeneratorSchema>;
