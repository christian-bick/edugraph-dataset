import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'coordinate-segment-division', generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('directed-segment-division', [Area.LineSegment, Scope.ProportionalShares, Ability.ProcedureExecution])]
};
export const CoordinateSegmentDivisionViewSchema = {} as const;
export type CoordinateSegmentDivisionViewConfig = ConfigFromSchema<typeof CoordinateSegmentDivisionViewSchema>;
