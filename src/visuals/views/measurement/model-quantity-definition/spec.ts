import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'model-quantity-definition',
    generalLabels: [Ability.ConceptSpecification, Ability.RelevanceEvaluation],
    compatibility: [requireTargetLabels('define-operational-measure', [Area.OperationalQuantityDefinition])]
};
export const ModelQuantityDefinitionViewSchema = {} as const;
export type ModelQuantityDefinitionViewConfig = ConfigFromSchema<typeof ModelQuantityDefinitionViewSchema>;
