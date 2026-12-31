import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-locate-whole',
    generalLabels: [Ability.VisualArticulation, Scope.ArabicNumerals, Scope.Numberline, Scope.SingleFrameOfReference],
    // Both modes include a dedicated one-million endpoint task.
    compatibility: [requireTargetLabels('whole-number-location-task', [Ability.VisualArticulation, Scope.NumbersSmaller1000000])]
};

export const NumbersLocateWholeViewSchema = {} as const;
export type NumbersLocateWholeViewConfig = ConfigFromSchema<typeof NumbersLocateWholeViewSchema>;
