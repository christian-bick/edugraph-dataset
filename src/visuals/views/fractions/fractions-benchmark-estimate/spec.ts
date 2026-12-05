import {Ability, Area, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-benchmark-estimate',
    compatibility: [{
        id: 'fractions-benchmark-estimate-evidence',
        dependencies: [{scope: 'generator', label: Area.NumericApproximation}],
        predicate: labels => labels.exact('generator', Area.NumericApproximation)
    }],
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithZero]
};

export const FractionsBenchmarkEstimateViewSchema = {} as const;
export type FractionsBenchmarkEstimateViewConfig = ConfigFromSchema<typeof FractionsBenchmarkEstimateViewSchema>;
