import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
const required = [
    Area.AffineExpressionDependence,
    Area.AverageRateOfChange,
    Area.ConstantTerm,
    Area.FunctionValueAtZero,
    Scope.SymbolicAlgebraicRepresentation,
    Ability.Interpretation
];
export const spec: ViewSpec = {
    viewId: 'symbolic-affine-parameter-interpretation',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('interpret-symbolic-affine-parameters', required)]
};
export const SymbolicAffineParameterInterpretationViewSchema = {} as const;
export type SymbolicAffineParameterInterpretationViewConfig = ConfigFromSchema<
    typeof SymbolicAffineParameterInterpretationViewSchema
>;
