import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numerical-power-law-rewrite',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('numerical-power-law-rewrite', [Area.ExponentLaws, Scope.IntegerExponent, Ability.ProcedureExecution])]
};

export const NumericalPowerLawRewriteViewSchema = {} as const;
export type NumericalPowerLawRewriteViewConfig = ConfigFromSchema<typeof NumericalPowerLawRewriteViewSchema>;
