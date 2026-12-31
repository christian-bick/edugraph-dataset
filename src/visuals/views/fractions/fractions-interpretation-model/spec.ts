import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {fractionReferenceRule, fractionReferenceSchema} from '../fraction-arithmetic-reference.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-interpretation-model',
    generalLabels: [
        Area.Equation,
        Scope.VisualNumbers,
        Ability.Interpretation,
        Scope.ArabicNumerals,
        Scope.Base10
    ],
    compatibility: [fractionReferenceRule]
};

export const FractionsInterpretationModelViewSchema = fractionReferenceSchema;

export type FractionsInterpretationModelViewConfig = ConfigFromSchema<
    typeof FractionsInterpretationModelViewSchema
>;
