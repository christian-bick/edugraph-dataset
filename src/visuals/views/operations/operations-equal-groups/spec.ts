import {fillsRectangle} from '../../../helpers/number-array.ts';
import {Ability, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec<typeof OperationsEqualGroupsViewSchema, 'operations-equal-groups'> = {
    viewId: 'operations-equal-groups',
    formsNumberArray: ({groupCount}) => fillsRectangle(groupCount, 3),
    generalLabels: [
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Ability.Interpretation
    ]
};

export const OperationsEqualGroupsViewSchema = {} as const;

export type OperationsEqualGroupsViewConfig = ConfigFromSchema<
    typeof OperationsEqualGroupsViewSchema
>;
