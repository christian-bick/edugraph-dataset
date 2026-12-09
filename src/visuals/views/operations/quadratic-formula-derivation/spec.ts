import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-formula-derivation',
    generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('quadratic-formula-derivation', [Area.QuadraticFormula, Area.CompletingSquare, Area.Parameter])]
};
export const QuadraticFormulaDerivationViewSchema = {} as const;
export type QuadraticFormulaDerivationViewConfig = ConfigFromSchema<typeof QuadraticFormulaDerivationViewSchema>;
