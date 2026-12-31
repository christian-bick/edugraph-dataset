import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'category-conclusion',
    generalLabels: [Ability.ResultInterpretation, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('draw-a-conclusion-about-observed-categories', [
        Area.FrequencyDistribution, Ability.ResultInterpretation, Ability.TextualArticulation
    ])]
};

const formats = [[Scope.DataTable, 'table'], [Scope.BarGraph, 'bars'], [Scope.PictureGraph, 'pictures']] as const;
export const CategoryConclusionViewSchema = {
    format: [formats.map(([label]) => label), selectExactLabelMap(formats), formats.map(([label]) => [label])]
} as const;
export type CategoryConclusionViewConfig = ConfigFromSchema<typeof CategoryConclusionViewSchema>;
