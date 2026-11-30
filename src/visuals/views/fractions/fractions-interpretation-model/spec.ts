import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-interpretation-model',
    generalLabels: [
        Area.Equation,
        Scope.VisualNumbers,
        Ability.Interpretation,
        Scope.ArabicNumerals,
        Scope.Base10
    ]
};

export const FractionsInterpretationModelViewSchema = {} as const;

export type FractionsInterpretationModelViewConfig = ConfigFromSchema<
    typeof FractionsInterpretationModelViewSchema
>;
