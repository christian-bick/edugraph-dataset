import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'bivariate-parameter-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('bivariate-parameter-interpretation-task', [Area.RegressionModel, Area.AffineExpressionDependence, Area.AverageRateOfChange, Area.ConstantTerm, ...capabilities])]
};
export const BivariateParameterInterpretationViewSchema = {} as const;
export type BivariateParameterInterpretationViewConfig = ConfigFromSchema<typeof BivariateParameterInterpretationViewSchema>;
