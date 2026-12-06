import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.TwoWayTable, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'two-way-table-construction',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('two-way-table-construction-task', [...capabilities])]
};
export const TwoWayTableConstructionViewSchema = {} as const;
export type TwoWayTableConstructionViewConfig = ConfigFromSchema<typeof TwoWayTableConstructionViewSchema>;
