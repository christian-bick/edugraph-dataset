import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Scope.VerbalAlgebraicRepresentation,
    Ability.ConceptSpecification, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'nonlinear-situation-invention', generalLabels: claims,
    compatibility: [requireTargetLabels('give-a-situation-for-a-nonlinear-rule', [Area.FunctionDomain, Area.NumericFunction, ...claims])]
};
export const NonlinearSituationInventionViewSchema = {} as const;
export type NonlinearSituationInventionViewConfig = ConfigFromSchema<typeof NonlinearSituationInventionViewSchema>;
