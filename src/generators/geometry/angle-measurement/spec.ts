import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'angle-measurement',
    generalLabels: [Area.Angle, Scope.DegreeScale]
};

const angleProfiles = [
    [[Area.AngleCalculation], true],
    [[Area.ShapeClassification], 'classify-opening'],
    [[], false]
] as const;

export const AngleMeasurementGeneratorSchema = {
    // Keep the published field and boolean values for released measurement and sketch plans.
    useProtractorMeasurement: [[Area.AngleCalculation, Area.ShapeClassification], selectExactLabelSetMap(angleProfiles)]
} as const;

export type AngleMeasurementGeneratorConfig = ConfigFromSchema<
    typeof AngleMeasurementGeneratorSchema
>;
