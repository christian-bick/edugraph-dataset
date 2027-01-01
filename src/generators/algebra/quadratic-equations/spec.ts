import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyProfiles = [
    [[Area.CompletingSquare, Area.ConstraintTransformationLogic], 'square-equivalence'],
    [[Area.CompletingSquare, Area.QuadraticFormula, Area.Parameter], 'general-parameters'],
    [[Area.EquationSolving], 'recognizable-square'],
    [[Area.EquationSolving, Area.Root], 'isolated-square'],
    [[Area.EquationSolving, Area.CompletingSquare], 'even-normalized-linear'],
    [[Area.EquationSolving, Area.QuadraticFormula], 'nonsquare-discriminant'],
    [[Area.EquationSolving, Area.AlgebraicFactorization], 'factorable'],
    [[Area.QuadraticFormula, Area.ComplexNumberStructure], 'discriminant-sign'],
    [[Area.EquationSolving, Area.ComplexNumberStructure, Scope.ComplexNumbers], 'negative-discriminant'],
    [[Area.FundamentalTheoremOfAlgebra, Scope.ComplexNumbers], 'complex-factorization-theorem'],
    [[Area.AlgebraicFactorization, Area.FunctionZeros], 'function-product'],
    [[Area.CompletingSquare, Area.FunctionExtrema], 'function-vertex']
] as const;
const realSolutionLabels = [Area.QuadraticFormula, Area.SolutionSet, Scope.RealNumbers] as const;
const realProfile = [realSolutionLabels, 'real-solution-count'] as const;
const profiles = [...legacyProfiles, realProfile] as const;
const alternatives = profiles.map(([labels]) => labels);
export const spec: GeneratorSpec = {
    generatorId: 'quadratic-equations',
    generalLabels: [Area.QuadraticExpressionDependence, Scope.SingleVariable]
};
export const QuadraticEquationsGeneratorSchema = {
    relation: [Array.from(new Set(alternatives.flat())), selectWeightedLabelSetMap(
        profiles.map(([labels, value]) => [labels, value, 1] as const), {restrictions: [
            {whenAll: realSolutionLabels, alternatives: [realSolutionLabels]},
            ...realSolutionLabels.map(label => ({whenNone: [label], alternatives: legacyProfiles.map(([labels]) => labels)}))
        ]}), alternatives]
} as const;
export type QuadraticEquationsGeneratorConfig = ConfigFromSchema<typeof QuadraticEquationsGeneratorSchema>;
