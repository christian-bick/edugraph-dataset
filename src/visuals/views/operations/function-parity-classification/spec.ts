import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-parity-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [
        requireTargetLabels('function-parity-classification', [Ability.ConceptClassification]),
        {
            id: 'target-requests-function-parity',
            dependencies: [Area.EvenFunctionSymmetry, Area.OddFunctionSymmetry].map(label => ({scope: 'target' as const, label})),
            predicate: context => context.exact('target', Area.EvenFunctionSymmetry) || context.exact('target', Area.OddFunctionSymmetry)
        }
    ]
};
const options = [
    [[Scope.SymbolicAlgebraicRepresentation], 'formula'],
    [[Scope.GraphicalAlgebraicRepresentation], 'graph']
] as const;
const labelSets = options.map(([labels]) => labels);
export const FunctionParityClassificationViewSchema = {
    presentation: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type FunctionParityClassificationViewConfig = ConfigFromSchema<typeof FunctionParityClassificationViewSchema>;
