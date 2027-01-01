import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'interpret-trial-estimate', generalLabels: [Scope.ObservedDataEvidence, Ability.ResultInterpretation],
    compatibility: [
        requireTargetLabels('interpret-recorded-estimate', [Area.ParameterEstimation, Area.RandomExperiment, Area.RelativeFrequency, Scope.ObservedDataEvidence, Ability.ResultInterpretation]),
        {id: 'recorded-trial-estimates', dependencies: [{scope: 'generator', label: Area.ParameterEstimation}],
            predicate: labels => labels.exact('generator', Area.ParameterEstimation)}
    ]
};
export const InterpretTrialEstimateViewSchema = {} as const;
export type InterpretTrialEstimateViewConfig = ConfigFromSchema<typeof InterpretTrialEstimateViewSchema>;
