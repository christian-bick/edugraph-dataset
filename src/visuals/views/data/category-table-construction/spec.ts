import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'category-table-construction',
    generalLabels: [Scope.DataTable, Ability.VisualArticulation],
    compatibility: [requireTargetLabels('build-frequency-table-from-totals', [
        Area.FrequencyDistribution, Scope.DataTable, Ability.VisualArticulation
    ])]
};

export const CategoryTableConstructionViewSchema = {} as const;
export type CategoryTableConstructionViewConfig = ConfigFromSchema<typeof CategoryTableConstructionViewSchema>;
