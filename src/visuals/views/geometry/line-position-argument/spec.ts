import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'line-position-argument',
    generalLabels: claims,
    compatibility: [requireTargetLabels('line-position-argument', [Area.Line, ...claims])]
};
export const LinePositionArgumentViewSchema = {} as const;
export type LinePositionArgumentViewConfig = ConfigFromSchema<typeof LinePositionArgumentViewSchema>;
