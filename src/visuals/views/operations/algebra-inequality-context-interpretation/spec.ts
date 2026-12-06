import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-inequality-context-interpretation',
    generalLabels: [Ability.ResultInterpretation, Ability.TextualReception],
    compatibility: [requireTargetLabels('interpret-two-step-inequality-in-context', [Area.Inequality, Area.SolutionSet, Scope.MultiStep, Ability.ResultInterpretation])]
};

export const AlgebraInequalityContextInterpretationViewSchema = {} as const;
export type AlgebraInequalityContextInterpretationViewConfig = ConfigFromSchema<typeof AlgebraInequalityContextInterpretationViewSchema>;
