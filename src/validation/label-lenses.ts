import {Scope} from 'edugraph-ts/generated';
import type {LabelLensCatalog} from '../types/label-lenses.ts';

/** Shared family roots. Coverage selectors can use these without activating supervision. */
export const labelLensSelections = {
    numberKind: {root: Scope.NumericSpace},
    numberRepresentation: {root: Scope.NumberRepresentation},
    base: {root: Scope.NumericBase},
    range: {root: Scope.NumericRange},
    sign: {root: Scope.NumericSign},
    zero: {root: Scope.NumericZero},
    operandCount: {root: Scope.OperandCardinality},
    smallestOperandDigits: {root: Scope.SmallestOperandDigitCount},
    largestOperandDigits: {root: Scope.LargestOperandDigitCount},
    dividendType: {root: Scope.DividendNumberType},
    divisorType: {root: Scope.DivisorNumberType},
    dividendDigits: {root: Scope.DividendDigitCount},
    divisorDigits: {root: Scope.DivisorDigitCount},
    referenceFrames: {root: Scope.ReferenceFrameComplexity}
} as const;

/** Number-kind includes fraction/decimal refinements; each operand-width role is independent. */
export const labelLenses = {
    version: 1,
    lenses: Object.entries(labelLensSelections).map(([id, {root}]) => ({id, root})),
    conflicts: [
        {id: 'LD-ZERO-CONFLICT-01', lensId: 'zero', labels: [Scope.NumbersWithZero, Scope.NumbersWithoutZero]},
        {id: 'LD-SIGN-CONFLICT-01', lensId: 'sign', labels: [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives]},
        {id: 'LD-FRAME-CONFLICT-01', lensId: 'referenceFrames',
            labels: [Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]}
    ]
} as const satisfies LabelLensCatalog;
