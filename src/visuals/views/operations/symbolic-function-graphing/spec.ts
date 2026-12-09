import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'symbolic-function-graphing',
    generalLabels: claims,
    compatibility: [requireTargetLabels('symbolic-function-graphing', claims), {
        id: 'polynomial-graph-needs-tail-or-root-evidence',
        dependencies: [Area.FunctionZeros, Area.FunctionEndBehavior].flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => [Area.FunctionZeros, Area.FunctionEndBehavior].some(label =>
            context.exact('target', label) && context.exact('generator', label))
    }]
};
export const SymbolicFunctionGraphingViewSchema = {
    expression: [[Scope.SymbolicAlgebraicRepresentation], hasLabel(Scope.SymbolicAlgebraicRepresentation)],
    technology: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]
} as const;
export type SymbolicFunctionGraphingViewConfig = ConfigFromSchema<typeof SymbolicFunctionGraphingViewSchema>;
