import {Ability} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'plane-angle-informal-argument',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation]
};
export const PlaneAngleInformalArgumentViewSchema = {} as const;
export type PlaneAngleInformalArgumentViewConfig = ConfigFromSchema<typeof PlaneAngleInformalArgumentViewSchema>;
