import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureExecution, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'paired-event-count', generalLabels: claims,
    compatibility: [requireTargetLabels('explain-an-unordered-pair-count', [Area.DoubleCounting, Area.DivisionCountingPrinciple, ...claims])]
};
export const PairedEventCountViewSchema = {} as const;
export type PairedEventCountViewConfig = ConfigFromSchema<typeof PairedEventCountViewSchema>;
