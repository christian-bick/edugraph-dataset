import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-decimal-periodicity-explanation',
    generalLabels: [Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('explain-rational-decimal-periodicity', [
        Area.RationalNumberCharacterization, Scope.RationalNumbers, Ability.DeductiveReasoning
    ])]
};

export const RationalDecimalPeriodicityExplanationViewSchema = {} as const;
export type RationalDecimalPeriodicityExplanationViewConfig =
    ConfigFromSchema<typeof RationalDecimalPeriodicityExplanationViewSchema>;
