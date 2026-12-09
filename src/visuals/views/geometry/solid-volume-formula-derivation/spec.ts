import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'solid-volume-formula-derivation',
    generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('solid-volume-formula-derivation', [
        Area.CavalieriPrinciple, Area.VolumeCalculation, Ability.ProcedureDerivation
    ])]
};
export const SolidVolumeFormulaDerivationViewSchema = {} as const;
export type SolidVolumeFormulaDerivationViewConfig = ConfigFromSchema<typeof SolidVolumeFormulaDerivationViewSchema>;
