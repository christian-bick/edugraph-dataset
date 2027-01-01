import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const models = [
    [[Area.AffineExpressionDependence], 'affine'],
    [[Area.DirectProportionalDependence], 'direct'],
    [[Area.InverseProportionalDependence], 'inverse']
] as const;
const choices = models.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'practical-function-assignments',
    generalLabels: [Area.NumericFunction, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]
};

export const PracticalFunctionAssignmentsGeneratorSchema = {
    model: [choices.flat(), selectExactLabelSetMap(models), choices]
} as const;
export type PracticalFunctionAssignmentsGeneratorConfig = ConfigFromSchema<typeof PracticalFunctionAssignmentsGeneratorSchema>;
