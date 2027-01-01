import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.ConceptClassification, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'classify-random-variables',
    generalLabels,
    compatibility: [requireTargetLabels('classify-random-variables', [
        Area.RandomVariable, Area.DiscreteProbabilityDistribution, Area.ContinuousProbabilityDistribution, ...generalLabels
    ])]
};
export const ClassifyRandomVariablesViewSchema = {} as const;
export type ClassifyRandomVariablesViewConfig = ConfigFromSchema<typeof ClassifyRandomVariablesViewSchema>;
