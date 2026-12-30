import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import {suppliedNumberLinePositioning} from '../../../helpers/supplied-number-line.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-rational-line-positioning',
    generalLabels: [Scope.Numberline, Scope.SingleFrameOfReference, Ability.VisualArticulation, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('rational-line-positioning-task', [Ability.VisualArticulation]),
        suppliedNumberLinePositioning('supplied-rational-line', [Scope.RationalNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithNegatives])]
};
export const NumbersRationalLinePositioningViewSchema = {} as const;
export type NumbersRationalLinePositioningViewConfig = ConfigFromSchema<typeof NumbersRationalLinePositioningViewSchema>;
