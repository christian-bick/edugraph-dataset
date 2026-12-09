import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-root-theorem-proof',
    generalLabels: [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('quadratic-root-theorem-proof', [Area.FundamentalTheoremOfAlgebra, Area.QuadraticExpressionDependence, Scope.DirectProof])]
};
export const QuadraticRootTheoremProofViewSchema = {} as const;
export type QuadraticRootTheoremProofViewConfig = ConfigFromSchema<typeof QuadraticRootTheoremProofViewSchema>;
