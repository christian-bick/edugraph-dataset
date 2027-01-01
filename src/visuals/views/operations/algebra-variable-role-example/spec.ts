import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {requestedVariableRole} from '../variable-role-spec.ts';

const abilities = [Ability.ConceptSpecification, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'algebra-variable-role-example',
    generalLabels: abilities,
    compatibility: [requestedVariableRole, requireTargetLabels('give-an-example-of-the-requested-variable-role', abilities)]
};

export const AlgebraVariableRoleExampleViewSchema = {} as const;
export type AlgebraVariableRoleExampleViewConfig = ConfigFromSchema<typeof AlgebraVariableRoleExampleViewSchema>;
