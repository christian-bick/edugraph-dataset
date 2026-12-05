import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-distance-context-problem',
    generalLabels: [Scope.Numberline, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [requireTargetLabels('apply-absolute-difference-in-context', [
        Area.DistanceCalculation, Area.AbsoluteNumberMagnitude, Area.Subtraction,
        Ability.ProcedureExecution, Ability.TextualReception
    ])]
};

export const RationalDistanceContextProblemViewSchema = {} as const;
export type RationalDistanceContextProblemViewConfig = ConfigFromSchema<typeof RationalDistanceContextProblemViewSchema>;
