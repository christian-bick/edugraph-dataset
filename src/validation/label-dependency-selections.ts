import {labelLensSelections} from './label-lenses.ts';
import {Scope} from 'edugraph-ts/generated';
import {concreteFrameSelection, frameSystemSelection, operandDigitSelection, positionalRepresentationSelection} from './label-dependencies.ts';

/** Stable diagnostic names, not additional ontology nodes or dependency rules. */
export const labelDependencySelections = {
    numeric: {root: Scope.NumericAbstraction},
    numberKind: labelLensSelections.numberKind,
    numeralSystem: {root: Scope.Numerals},
    positionalRepresentation: positionalRepresentationSelection,
    base: labelLensSelections.base,
    range: labelLensSelections.range,
    sign: labelLensSelections.sign,
    zero: labelLensSelections.zero,
    operandCount: labelLensSelections.operandCount,
    operandDigits: operandDigitSelection,
    fraction: {root: Scope.FractionNumbers},
    fractionMagnitude: {labels: [Scope.ProperFractions, Scope.ImproperFractions]},
    decimal: {root: Scope.DecimalNumbers},
    referenceFrames: labelLensSelections.referenceFrames,
    frameSystem: frameSystemSelection,
    concreteFrame: concreteFrameSelection
} as const;

/** Preserve existing diagnostic wording; range checking does not calculate bounds here. */
export const labelDependencyFacets = {
    ...labelDependencySelections, range: {...labelDependencySelections.range, check: 'presence-only'}
} as const;
