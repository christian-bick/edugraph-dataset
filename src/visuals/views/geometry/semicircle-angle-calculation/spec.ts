import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'semicircle-angle-calculation';
export const spec: ViewSpec = {
    viewId,
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels(viewId, [Area.DiameterAngleTheorem, Area.TriangleAngleSum, Area.AngleCalculation,
            Scope.DegreeScale, Ability.ProcedureExecution]),
        {id: 'complete-semicircle-triangle',
            dependencies: [{scope: 'generator', label: Area.TriangleAngleSum}],
            predicate: context => context.exact('generator', Area.TriangleAngleSum)}
    ]
};
export const SemicircleAngleCalculationViewSchema = {} as const;
export type SemicircleAngleCalculationViewConfig = ConfigFromSchema<typeof SemicircleAngleCalculationViewSchema>;
