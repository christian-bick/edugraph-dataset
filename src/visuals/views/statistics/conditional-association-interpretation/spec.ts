import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.TwoWayTable, Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'conditional-association-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('conditional-association-interpretation-task', [Area.ConditionalRelativeFrequency, Area.ContingencyAssociation, ...capabilities])]
};
export const ConditionalAssociationInterpretationViewSchema = {} as const;
export type ConditionalAssociationInterpretationViewConfig = ConfigFromSchema<typeof ConditionalAssociationInterpretationViewSchema>;
