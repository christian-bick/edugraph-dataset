import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'match-building-view',
    generalLabels: [Scope.ArabicNumerals, Ability.SpatialInterpretation],
    compatibility: [requireTargetLabels('match-an-oriented-plan-to-a-cube-building', [Ability.SpatialInterpretation])]
};

export const MatchBuildingViewViewSchema = {} as const;
export type MatchBuildingViewViewConfig = ConfigFromSchema<typeof MatchBuildingViewViewSchema>;
