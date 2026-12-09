import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'two-way-table-independence-test', generalLabels: [Scope.TwoWayTable, Ability.ProcedureExecution, Ability.ConceptClassification],
    compatibility: [requireTargetLabels('two-way-table-independence-test', [Area.FrequencyDistribution, Area.EventIndependence, Scope.TwoWayTable, Ability.ProcedureExecution, Ability.ConceptClassification])]
};
export const TwoWayTableIndependenceTestViewSchema = {} as const;
export type TwoWayTableIndependenceTestViewConfig = ConfigFromSchema<typeof TwoWayTableIndependenceTestViewSchema>;
