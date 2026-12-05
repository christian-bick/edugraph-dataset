import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-compare-benchmark-models',
    compatibility: [{
        id: 'fractions-compare-benchmark-models-evidence',
        dependencies: [{scope: 'generator', label: Area.FractionReferenceComparison}],
        predicate: labels => labels.exact('generator', Area.FractionReferenceComparison)
    }],
    generalLabels: [
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Ability.ProcedureUnderstanding
    ]
};

export const FractionsCompareBenchmarkModelsViewSchema = {} as const;

export type FractionsCompareBenchmarkModelsViewConfig = ConfigFromSchema<
    typeof FractionsCompareBenchmarkModelsViewSchema
>;
