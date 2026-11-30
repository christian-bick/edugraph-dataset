import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-understanding-model',
    generalLabels: [
        Area.Equation,
        Scope.VisualNumbers,
        Ability.ProcedureUnderstanding,
        Ability.Formalization,
        Scope.ArabicNumerals,
        Scope.Base10
    ]
};

export const FractionsUnderstandingModelViewSchema = {} as const;

export type FractionsUnderstandingModelViewConfig = ConfigFromSchema<
    typeof FractionsUnderstandingModelViewSchema
>;
