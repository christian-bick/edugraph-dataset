import {fillsRectangle} from '../../../helpers/number-array.ts';
import {rejectTargetLabels} from '../../../../lib/target-policies.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {Ability, deductAdmitting, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
export const CountingIncDecViewSchema = {} as const;

export type CountingIncDecViewConfig = ConfigFromSchema<typeof CountingIncDecViewSchema>;

export const spec: ViewSpec<typeof CountingIncDecViewSchema, 'counting-inc-dec'> = {
    viewId: 'counting-inc-dec',
    formsNumberArray: ({numObjects}) => fillsRectangle(numObjects, 5),
    generalLabels: [
        Scope.ArabicNumerals,
        Scope.VisualNumbers,
        Ability.ProcedureExecution
    ],
    compatibility: [
        rejectTargetLabels('counting-capacity', [
            ...deductAdmitting([Scope.NumbersLarger20])
        ])
    ]
};
