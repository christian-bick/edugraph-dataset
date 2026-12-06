import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.TwoWayTable, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'two-way-table-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('two-way-table-interpretation-task', [...capabilities])]
};
export const TwoWayTableInterpretationViewSchema = {} as const;
export type TwoWayTableInterpretationViewConfig = ConfigFromSchema<typeof TwoWayTableInterpretationViewSchema>;
