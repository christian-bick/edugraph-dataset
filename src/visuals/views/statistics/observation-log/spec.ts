import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'observation-log',
    generalLabels: [Scope.DataTable, Ability.InformationExtraction, Ability.Formalization],
    compatibility: [requireTargetLabels('record-individual-observations', [
        Area.StatisticalVariable, Scope.DataTable, Ability.InformationExtraction, Ability.Formalization
    ])]
};

export const ObservationLogViewSchema = {} as const;
export type ObservationLogViewConfig = ConfigFromSchema<typeof ObservationLogViewSchema>;
