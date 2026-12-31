import {Ability, Area, Scope} from 'edugraph-ts';

export const fractionReferenceClaims = [
    Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation, Ability.Interpretation, Ability.TextualArticulation
];

export const fractionReferencePresentation = [Area.FractionNotation, Scope.ArabicNumerals, ...fractionReferenceClaims];
