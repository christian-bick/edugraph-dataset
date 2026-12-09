import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'event-independence-product-test',
    generalLabels: [Ability.ProcedureExecution, Ability.ConceptClassification],
    compatibility: [
        requireTargetLabels('event-independence-product-test', [Area.EventIndependence, Ability.ProcedureExecution, Ability.ConceptClassification])
    ]
};
export const EventIndependenceProductTestViewSchema = {} as const;
export type EventIndependenceProductTestViewConfig = ConfigFromSchema<typeof EventIndependenceProductTestViewSchema>;
