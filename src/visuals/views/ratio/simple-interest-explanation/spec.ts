import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'simple-interest-explanation',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.ProcedureExecution,
        Ability.TextualReception, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('explain-fixed-base-interest', [
            Area.PercentageRateApplication, Area.ProportionalScaling, Scope.MultiStep, Scope.SingleFrameOfReference,
            Ability.ProcedureExecution, Ability.TextualReception, Ability.TextualArticulation
        ]),
        {
            id: 'apply-the-same-rate-to-the-same-base',
            dependencies: [Area.PercentageRateApplication, Scope.SingleFrameOfReference].map(label => ({scope: 'generator' as const, label})),
            predicate: labels => labels.exact('generator', Area.PercentageRateApplication)
                && labels.exact('generator', Scope.SingleFrameOfReference)
        }
    ]
};

export const SimpleInterestExplanationViewSchema = {} as const;
export type SimpleInterestExplanationViewConfig = ConfigFromSchema<typeof SimpleInterestExplanationViewSchema>;
