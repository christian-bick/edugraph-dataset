import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'power-root-method-choice';
const abilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...abilities, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels(viewId, [Area.Iteration, ...abilities])]
};
export const PowerRootMethodChoiceViewSchema = {} as const;
export type PowerRootMethodChoiceViewConfig = ConfigFromSchema<typeof PowerRootMethodChoiceViewSchema>;
