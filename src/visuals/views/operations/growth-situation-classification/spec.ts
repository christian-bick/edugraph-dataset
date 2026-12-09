import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'growth-situation-classification',
    generalLabels: [Scope.VerbalAlgebraicRepresentation, Ability.ConceptClassification],
    compatibility: [requireTargetLabels('growth-situation-classification', [Scope.VerbalAlgebraicRepresentation, Ability.ConceptClassification])]
};
export const GrowthSituationClassificationViewSchema = {} as const;
export type GrowthSituationClassificationViewConfig = ConfigFromSchema<typeof GrowthSituationClassificationViewSchema>;
