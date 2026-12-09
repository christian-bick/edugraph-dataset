import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureIdentification,Ability.ProcedureExecution];
export const spec: ViewSpec = {
    viewId: 'counting-based-event-probability', generalLabels: abilities,
    compatibility: [requireTargetLabels('counting-based-event-probability', [Area.ClassicalProbability,...abilities] )]
};
export const CountingBasedEventProbabilityViewSchema = {} as const;
export type CountingBasedEventProbabilityViewConfig = ConfigFromSchema<typeof CountingBasedEventProbabilityViewSchema>;
