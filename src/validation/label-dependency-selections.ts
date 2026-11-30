import {Scope} from 'edugraph-ts/generated';
import {operandDigitSelection, positionalRepresentationSelection} from './label-dependencies.ts';

/** Stable diagnostic names, not additional ontology nodes or dependency rules. */
export const labelDependencySelections = {
    numeric: {root: Scope.NumericAbstraction},
    numberKind: {root: Scope.NumericSpace},
    numeralSystem: {root: Scope.Numerals},
    positionalRepresentation: positionalRepresentationSelection,
    base: {root: Scope.NumericBase},
    range: {root: Scope.NumericRange},
    sign: {root: Scope.NumericSign},
    zero: {root: Scope.NumericZero},
    operandCount: {root: Scope.OperandCardinality},
    operandDigits: operandDigitSelection,
    fraction: {root: Scope.FractionNumbers},
    fractionMagnitude: {labels: [Scope.ProperFractions, Scope.ImproperFractions]},
    decimal: {root: Scope.DecimalNumbers},
    referenceFrames: {root: Scope.ReferenceFrameComplexity}
} as const;

/** Preserve existing diagnostic wording; range checking does not calculate bounds here. */
export const labelDependencyFacets = {
    ...labelDependencySelections, range: {...labelDependencySelections.range, check: 'presence-only'}
} as const;
