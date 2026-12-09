import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-domain-interpretation',
    generalLabels: [Ability.Interpretation, Ability.VisualReception, Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem],
    compatibility: [requireTargetLabels('function-domain-interpretation', [
        Area.NumericFunction, Area.FunctionDomain, Ability.Interpretation, Ability.VisualReception
    ])]
};
export const FunctionDomainInterpretationViewSchema = {
    context: [[Ability.TextualReception], hasLabel(Ability.TextualReception)]
} as const;
export type FunctionDomainInterpretationViewConfig = ConfigFromSchema<typeof FunctionDomainInterpretationViewSchema>;
