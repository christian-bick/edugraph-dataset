import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptSpecification, Ability.RelevanceEvaluation];
export const spec: ViewSpec = {
    viewId: 'geometric-model-choice',
    generalLabels: claims,
    compatibility: [requireTargetLabels('geometric-model-choice', [Area.GeometricIdealization, ...claims])]
};
export const GeometricModelChoiceViewSchema = {} as const;
export type GeometricModelChoiceViewConfig = ConfigFromSchema<typeof GeometricModelChoiceViewSchema>;
