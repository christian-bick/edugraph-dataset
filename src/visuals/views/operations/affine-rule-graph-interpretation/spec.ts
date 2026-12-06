import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.SymbolicAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'affine-rule-graph-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('affine-rule-graph-interpretation-task', [Area.NumericFunction, Area.AffineExpressionDependence, Area.Equation, ...capabilities])]
};
export const AffineRuleGraphInterpretationViewSchema = {} as const;
export type AffineRuleGraphInterpretationViewConfig = ConfigFromSchema<typeof AffineRuleGraphInterpretationViewSchema>;
