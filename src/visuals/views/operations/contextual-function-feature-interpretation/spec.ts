import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const features = [Area.FunctionZeros, Area.FunctionValueAtZero, Area.FunctionMonotonicity, Area.FunctionSign, Area.FunctionExtrema, Area.FunctionSymmetry, Area.FunctionEndBehavior, Area.FunctionPeriodicity];
export const spec: ViewSpec = {
    viewId: 'contextual-function-feature-interpretation',
    generalLabels: [Ability.Interpretation, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('contextual-function-feature-interpretation', [Area.NumericFunction, Ability.Interpretation, Ability.TextualReception]),
        {
            id: 'target-requests-contextual-feature',
            dependencies: features.map(label => ({scope: 'target' as const, label})),
            predicate: context => features.some(label => context.exact('target', label))
        }
    ]
};
const options = [
    [[Scope.GraphicalAlgebraicRepresentation], 'graph'],
    [[Scope.TabularAlgebraicRepresentation], 'table']
] as const;
const labelSets = options.map(([labels]) => labels);
export const ContextualFunctionFeatureInterpretationViewSchema = {
    presentation: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type ContextualFunctionFeatureInterpretationViewConfig = ConfigFromSchema<typeof ContextualFunctionFeatureInterpretationViewSchema>;
