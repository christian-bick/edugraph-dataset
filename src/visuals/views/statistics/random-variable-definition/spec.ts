import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'random-variable-definition',
    generalLabels: [Ability.ConceptSpecification],
    compatibility: [requireTargetLabels('random-variable-definition', [
        Area.RandomVariable, Area.SampleSpace, Ability.ConceptSpecification
    ])]
};
export const RandomVariableDefinitionViewSchema = {} as const;
export type RandomVariableDefinitionViewConfig = ConfigFromSchema<typeof RandomVariableDefinitionViewSchema>;
