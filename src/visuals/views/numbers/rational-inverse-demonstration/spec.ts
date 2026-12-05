import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-inverse-demonstration',
    generalLabels: [Ability.ProcedureUnderstanding, Scope.Numberline],
    compatibility: [requireTargetLabels('demonstrate-additive-inverse', [Area.Addition, Area.InverseElement, Ability.ProcedureUnderstanding])]
};

export const RationalInverseDemonstrationViewSchema = {} as const;
export type RationalInverseDemonstrationViewConfig = ConfigFromSchema<typeof RationalInverseDemonstrationViewSchema>;
