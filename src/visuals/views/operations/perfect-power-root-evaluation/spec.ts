import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'perfect-power-root-evaluation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('perfect-power-root-evaluation', [Area.Root, Scope.IntegerNumbers, Ability.ProcedureExecution])]
};

export const PerfectPowerRootEvaluationViewSchema = {} as const;
export type PerfectPowerRootEvaluationViewConfig = ConfigFromSchema<typeof PerfectPowerRootEvaluationViewSchema>;
