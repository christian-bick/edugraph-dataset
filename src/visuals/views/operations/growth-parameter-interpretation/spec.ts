import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'growth-parameter-interpretation',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('growth-parameter-interpretation', [Area.FunctionValueAtZero, Area.ExponentialExpressionDependence, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation])]
};
export const GrowthParameterInterpretationViewSchema = {} as const;
export type GrowthParameterInterpretationViewConfig = ConfigFromSchema<typeof GrowthParameterInterpretationViewSchema>;
