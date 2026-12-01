import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-operation-model',
    generalLabels: [
        Scope.VisualNumbers,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals,
        Scope.Base10
    ],
    compatibility: [{
        id: 'fraction-operation-model-target-context',
        description: 'The fraction model participates only when the target requests fraction or mixed-number arithmetic.',
        dependencies: [Scope.FractionNumbers, Scope.MixedNumbers].map(label => ({scope: 'target' as const, label})),
        predicate: context => context.has('target', Scope.FractionNumbers) || context.has('target', Scope.MixedNumbers)
    }]
};

export const FractionsOperationModelViewSchema = {} as const;

export type FractionsOperationModelViewConfig = ConfigFromSchema<
    typeof FractionsOperationModelViewSchema
>;
