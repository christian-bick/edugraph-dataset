import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId: 'quadratic-rule-recovery',
    generalLabels: claims,
    compatibility: [requireTargetLabels('quadratic-rule-recovery', [Area.NumericFunction, Area.QuadraticExpressionDependence,
        Area.FunctionExtrema, ...claims])]
};
const profiles = [[[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation], 'graph']] as const;
const labelSets = profiles.map(([labels]) => labels);
export const QuadraticRuleRecoveryViewSchema = {
    source: [[...new Set(labelSets.flat())], selectExactLabelSetMap(profiles), labelSets]
} as const;
export type QuadraticRuleRecoveryViewConfig = ConfigFromSchema<typeof QuadraticRuleRecoveryViewSchema>;
