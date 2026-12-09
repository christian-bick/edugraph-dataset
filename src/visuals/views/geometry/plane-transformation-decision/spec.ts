import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptClassification, Ability.SpatialInterpretation];
export const spec: ViewSpec = {
    viewId: 'plane-transformation-decision',
    generalLabels: claims,
    compatibility: [requireTargetLabels('plane-transformation-decision', [Area.CongruenceRelation, Scope.TwoDimensional, ...claims])]
};
export const PlaneTransformationDecisionViewSchema = {} as const;
export type PlaneTransformationDecisionViewConfig = ConfigFromSchema<typeof PlaneTransformationDecisionViewSchema>;
