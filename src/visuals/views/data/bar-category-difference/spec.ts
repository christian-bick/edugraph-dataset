import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {barGraphCompatibility, BarGraphViewSchema} from '../bar-graph-spec.ts';

export const spec: ViewSpec = {
    viewId: 'bar-category-difference',
    generalLabels: [Scope.BarGraph, Ability.InformationExtraction, Ability.ProcedureExecution],
    compatibility: [...barGraphCompatibility, requireTargetLabels('read-and-compare-frequency-bars', [
        Area.FrequencyDistribution, Area.Subtraction, Scope.BarGraph, Scope.SingleStep,
        Ability.InformationExtraction, Ability.ProcedureExecution
    ])]
};

export const BarCategoryDifferenceViewSchema = BarGraphViewSchema;
export type BarCategoryDifferenceViewConfig = ConfigFromSchema<typeof BarCategoryDifferenceViewSchema>;
