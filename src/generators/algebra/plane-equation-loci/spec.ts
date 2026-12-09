import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
export const spec: GeneratorSpec = {
    generatorId:'plane-equation-loci', generalLabels:[Scope.TwoVariables,Area.Equation,Area.SolutionSet,Area.RelationSatisfaction,Area.OrderedCoordinatePair]
};
export const PlaneEquationLociGeneratorSchema = {} as const;
export type PlaneEquationLociGeneratorConfig = ConfigFromSchema<typeof PlaneEquationLociGeneratorSchema>;
