import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'complex-form-equivalence-explanation', generalLabels: [Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('complex-form-equivalence-explanation', [Area.ComplexPlane, Area.ComplexPolarNotation, Area.PolarCoordinateRepresentation, Scope.ComplexNumbers, Ability.DeductiveReasoning])]};
export const ComplexFormEquivalenceExplanationViewSchema = {} as const;
export type ComplexFormEquivalenceExplanationViewConfig = ConfigFromSchema<typeof ComplexFormEquivalenceExplanationViewSchema>;
