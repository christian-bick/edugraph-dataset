import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'trigonometric-solution-interpretation', generalLabels: [Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('trigonometric-solution-interpretation', [Area.SolutionSet, Ability.ResultInterpretation])]};
export const TrigonometricSolutionInterpretationViewSchema = {} as const;
export type TrigonometricSolutionInterpretationViewConfig = ConfigFromSchema<typeof TrigonometricSolutionInterpretationViewSchema>;
