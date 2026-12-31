import {labelLensSelections} from './label-lenses.ts';
import {Scope} from 'edugraph-ts/generated';
import {concreteFrameSelection, frameSystemSelection, operandDigitSelection, positionalRepresentationSelection} from './label-dependencies.ts';

/** Stable diagnostic names, not additional ontology nodes or dependency rules. */
export const labelDependencySelections = {
    numeric: {root: Scope.NumericAbstraction},
    ...labelLensSelections,
    integer: {root: Scope.IntegerNumbers},
    integerDividend: {root: Scope.IntegerDividend},
    integerDivisor: {root: Scope.IntegerDivisor},
    nonIntegerDividend: {labels: [Scope.DecimalDividend, Scope.FractionDividend]},
    nonIntegerDivisor: {labels: [Scope.DecimalDivisor, Scope.FractionDivisor]},
    scientific: {root: Scope.ScientificExponentNotation},
    complex: {root: Scope.ComplexNumbers},
    irrational: {root: Scope.IrrationalNumbers},
    numeralSystem: {root: Scope.Numerals},
    positionalRepresentation: positionalRepresentationSelection,
    operandDigits: operandDigitSelection,
    fraction: {root: Scope.FractionNumbers},
    fractionMagnitude: {labels: [Scope.ProperFractions, Scope.ImproperFractions]},
    decimal: {root: Scope.DecimalNumbers},
    frameSystem: frameSystemSelection,
    concreteFrame: concreteFrameSelection
} as const;

/** Preserve existing diagnostic wording; range checking does not calculate bounds here. */
export const labelDependencyFacets = {
    ...labelDependencySelections, range: {...labelDependencySelections.range, check: 'presence-only'}
} as const;
