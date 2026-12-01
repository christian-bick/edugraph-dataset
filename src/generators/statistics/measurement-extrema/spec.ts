import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec<typeof MeasurementExtremaGeneratorSchema> = {
    generatorId: 'measurement-extrema',
    // SPEC-12: retain the existing broad matching/plan capability while enriching annotations.
    // Every eighth-unit extrema dataset has a noninteger observation above one; all admitted
    // projections retain its mixed-number measurements and required arithmetic answers.
    inferredLabels: [{produces: [Scope.MixedNumbers], infer: () => [Scope.MixedNumbers]}],
    generalLabels: [Area.StatisticalVariable, Scope.FractionNumbers, Scope.SingleFrameOfReference]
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
