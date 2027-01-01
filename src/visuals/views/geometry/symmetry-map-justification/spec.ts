import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'symmetry-map-justification',
    generalLabels: claims,
    compatibility: [requireTargetLabels('symmetry-map-justification', [Area.SymmetryRelation, ...claims])]
};
export const SymmetryMapJustificationViewSchema = {} as const;
export type SymmetryMapJustificationViewConfig = ConfigFromSchema<typeof SymmetryMapJustificationViewSchema>;
