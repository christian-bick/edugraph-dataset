import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {requestedVariableRole} from '../variable-role-spec.ts';

const abilities = [Ability.Formalization, Ability.TextualReception];

export const spec: ViewSpec = {
    viewId: 'algebra-variable-role-use',
    generalLabels: abilities,
    compatibility: [requestedVariableRole, requireTargetLabels('formalize-a-given-variable-role', abilities)]
};

export const AlgebraVariableRoleUseViewSchema = {} as const;
export type AlgebraVariableRoleUseViewConfig = ConfigFromSchema<typeof AlgebraVariableRoleUseViewSchema>;
