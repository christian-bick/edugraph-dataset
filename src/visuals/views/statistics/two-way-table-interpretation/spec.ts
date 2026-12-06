import {Ability, Scope} from 'edugraph-ts';
import {ontologyNeutral} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {selectTwoWayTableCell} from '../two-way-table-focus.ts';

const capabilities = [Scope.TwoWayTable, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'two-way-table-interpretation',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('two-way-table-interpretation-task', [...capabilities])]
};
export const TwoWayTableInterpretationViewSchema = {
    cell: ontologyNeutral(selectTwoWayTableCell)
} as const;
export type TwoWayTableInterpretationViewConfig = ConfigFromSchema<typeof TwoWayTableInterpretationViewSchema>;
