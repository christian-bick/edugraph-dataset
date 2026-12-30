import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'radical-rational-power-rewrite',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('radical-rational-power-rewrite', [Area.ExponentLaws, Area.RootIndex, Scope.FractionExponent, Ability.ProcedureExecution])]
};

export const RadicalRationalPowerRewriteViewSchema = {} as const;
export type RadicalRationalPowerRewriteViewConfig = ConfigFromSchema<typeof RadicalRationalPowerRewriteViewSchema>;
