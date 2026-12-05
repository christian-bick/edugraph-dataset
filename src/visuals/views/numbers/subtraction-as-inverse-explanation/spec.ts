import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'subtraction-as-inverse-explanation',
    generalLabels: [Scope.Numberline, Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('subtract-rational-as-adding-opposite', [Area.Addition, Area.Subtraction, Area.InverseElement])]
};

export const SubtractionAsInverseExplanationViewSchema = {} as const;
export type SubtractionAsInverseExplanationViewConfig = ConfigFromSchema<typeof SubtractionAsInverseExplanationViewSchema>;
