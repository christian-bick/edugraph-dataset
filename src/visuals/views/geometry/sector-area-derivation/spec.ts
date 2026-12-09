import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sector-area-derivation', generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('sector-area-derivation', [Area.ArcSectorProportionality, Area.CircularSector, Ability.ProcedureDerivation])]
};
export const SectorAreaDerivationViewSchema = {} as const;
export type SectorAreaDerivationViewConfig = ConfigFromSchema<typeof SectorAreaDerivationViewSchema>;
