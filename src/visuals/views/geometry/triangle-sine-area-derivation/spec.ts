import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialGeneration, Ability.ProcedureDerivation];
export const spec: ViewSpec = {
    viewId: 'triangle-sine-area-derivation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('triangle-sine-area-derivation', [...claims, Area.TriangleSineAreaFormula])]
};
export const TriangleSineAreaDerivationViewSchema = {} as const;
export type TriangleSineAreaDerivationViewConfig = ConfigFromSchema<typeof TriangleSineAreaDerivationViewSchema>;
