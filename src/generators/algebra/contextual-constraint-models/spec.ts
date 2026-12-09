import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Equation], 'equation'],
    [[Area.Inequality], 'inequality'],
    [[Area.SystemOfEquations], 'system-equations'],
    [[Area.SystemOfInequalities], 'system-inequalities'],
    [[Area.ConstraintSystem, Area.Equation, Area.Inequality], 'mixed'],
    [[Area.Equation, Area.AffineExpressionDependence, Area.VaryingVariable, Scope.TwoVariables], 'implicit-two'],
    [[Area.Equation, Area.AffineExpressionDependence, Area.VaryingVariable, Scope.ThreeVariables], 'implicit-three']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {generatorId: 'contextual-constraint-models', generalLabels: []};
export const ContextualConstraintModelsGeneratorSchema = {
    constraint: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;
export type ContextualConstraintModelsGeneratorConfig = ConfigFromSchema<typeof ContextualConstraintModelsGeneratorSchema>;
