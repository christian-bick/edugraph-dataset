import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-solution-count-construction',
    generalLabels: [Ability.ConceptSpecification, Ability.Formalization],
    compatibility: [
        requireTargetLabels('equation-solution-count-construction-task', [Area.AffineExpressionDependence, Area.Equation, Area.SolutionSet]),
        {
            id: 'equation-solution-count-construction-profile',
            dependencies: [{scope: 'generator', label: Area.Equation}],
            predicate: labels => labels.exact('generator', Area.Equation)
        }
    ]
};
export const EquationSolutionCountConstructionViewSchema = {} as const;
export type EquationSolutionCountConstructionViewConfig = ConfigFromSchema<typeof EquationSolutionCountConstructionViewSchema>;
