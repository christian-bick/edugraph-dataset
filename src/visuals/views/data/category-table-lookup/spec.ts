import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'category-table-lookup',
    generalLabels: [Scope.DataTable, Ability.InformationExtraction],
    compatibility: [requireTargetLabels('read-one-category-frequency', [
        Area.FrequencyDistribution, Scope.DataTable, Ability.InformationExtraction
    ])]
};

export const CategoryTableLookupViewSchema = {} as const;
export type CategoryTableLookupViewConfig = ConfigFromSchema<typeof CategoryTableLookupViewSchema>;
