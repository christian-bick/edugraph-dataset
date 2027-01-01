import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureApplicability, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'measure-unit-choice',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...abilities],
    compatibility: [
        requireTargetLabels('choose-and-explain-measurement-unit', abilities),
        {
            id: 'unit-choice-area',
            dependencies: [Area.Iteration, Area.UnitScaleRelation].map(label => ({scope: 'target', label})),
            predicate: labels => labels.exact('target', Area.Iteration) || labels.exact('target', Area.UnitScaleRelation)
        }
    ]
};
export const MeasureUnitChoiceViewSchema = {} as const;
export type MeasureUnitChoiceViewConfig = ConfigFromSchema<typeof MeasureUnitChoiceViewSchema>;
