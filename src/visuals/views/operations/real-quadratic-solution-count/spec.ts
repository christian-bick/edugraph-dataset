import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'real-quadratic-solution-count';
const abilities = [Ability.ConceptClassification, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: abilities,
    compatibility: [
        requireTargetLabels(viewId, [Area.QuadraticExpressionDependence, Area.QuadraticFormula, Area.SolutionSet, Scope.RealNumbers, ...abilities]),
        {id: 'real-quadratic-root-domain',
            dependencies: [{scope: 'generator', label: Scope.RealNumbers}],
            predicate: context => context.exact('generator', Scope.RealNumbers)}
    ]
};
export const RealQuadraticSolutionCountViewSchema = {} as const;
export type RealQuadraticSolutionCountViewConfig = ConfigFromSchema<typeof RealQuadraticSolutionCountViewSchema>;
