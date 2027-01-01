import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.SymbolicAlgebraicRepresentation, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'elimination-algorithm-explanation', generalLabels: claims,
    compatibility: [
        requireTargetLabels('explain-elimination-trace', [Area.SystemOfEquations, Area.LinearSystemSolutionSet, Area.SystemElimination, ...claims]),
        {id: 'elimination-trace-producer', dependencies: [{scope: 'generator', label: Area.SystemElimination}],
            predicate: labels => labels.exact('generator', Area.SystemElimination)}
    ]};
export const EliminationAlgorithmExplanationViewSchema = {} as const;
export type EliminationAlgorithmExplanationViewConfig = ConfigFromSchema<typeof EliminationAlgorithmExplanationViewSchema>;
