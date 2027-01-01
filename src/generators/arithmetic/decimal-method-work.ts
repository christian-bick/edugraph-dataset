import type {
    DecimalMethodComparisonProblem, DecimalStandardAddSubtractProblem, DecimalStandardDivisionProblem, DecimalStandardMultiplicationProblem
} from '../../types/problems.ts';
import {pick, randomInteger} from '../ratio/helpers.ts';
import {decimalDivisionStep} from './decimal-division-step-helpers.ts';
import {buildStandardAddSubtractProblem} from './standard-add-subtract-work.ts';
import {decimalDigits, exactDecimal} from './standard-decimal-helpers.ts';
import {buildStandardMultiplicationProblem} from './standard-multiplication-work.ts';

const kind = 'decimal-method-comparison';

export function columnMethodComparison(operation: 'addition' | 'subtraction'): DecimalMethodComparisonProblem {
    const topTenths = randomInteger(3, 7);
    const bottomTenths = randomInteger(operation === 'addition' ? 10 - topTenths : 1, 9);
    const top = exactDecimal(10 * randomInteger(12, 15) + topTenths, 1);
    const bottom = exactDecimal(100 * randomInteger(1, 3) + 10 * bottomTenths + randomInteger(1, 9), 2);
    const scale = bottom.scale;
    const topCoefficient = 10 * top.coefficient;
    const bottomCoefficient = bottom.coefficient;
    const integers = buildStandardAddSubtractProblem(operation, topCoefficient, bottomCoefficient);
    const alignment = {
        scale, topCoefficient, bottomCoefficient,
        topNumeral: exactDecimal(topCoefficient, scale).numeral,
        bottomNumeral: bottom.numeral
    };
    const work: DecimalStandardAddSubtractProblem = {
        kind: 'decimal-standard-add-subtract', base: 10, operation, top, bottom, alignment,
        result: exactDecimal(integers.result, scale),
        columns: integers.columns.map(({placeValue: _placeValue, ...column}, index) => ({...column, placeExponent: index - scale}))
    };
    return {kind, operation, work, methods: [
        {alignment: 'decimal-point', topNumeral: alignment.topNumeral, bottomNumeral: bottom.numeral},
        {alignment: 'last-digit', topNumeral: top.numeral, bottomNumeral: bottom.numeral}
    ]};
}

export function multiplicationMethodComparison({positivePartialRows = false}: {
    positivePartialRows?: boolean;
} = {}): DecimalMethodComparisonProblem {
    const multiplicand = exactDecimal(randomInteger(25, 49), 1);
    const drawnMultiplier = randomInteger(46, 89);
    // Keep the original draw unless the review would display a zero-valued partial product.
    const multiplier = exactDecimal(positivePartialRows && drawnMultiplier % 10 === 0 ? drawnMultiplier + 1 : drawnMultiplier, 2);
    const integers = buildStandardMultiplicationProblem(multiplicand.coefficient, multiplier.coefficient);
    const totalScale = multiplicand.scale + multiplier.scale;
    const product = exactDecimal(integers.product, totalScale);
    const coefficientDigits = decimalDigits(integers.product);
    const work: DecimalStandardMultiplicationProblem = {
        kind: 'decimal-standard-multiplication', base: 10, multiplicand, multiplier, product, unscaledProduct: integers.product,
        multiplicandDigits: decimalDigits(multiplicand.coefficient), multiplierDigits: decimalDigits(multiplier.coefficient),
        partialRows: integers.partialRows, sumColumns: integers.sumColumns,
        decimalPlacement: {totalScale, coefficientDigits, paddedDigits: coefficientDigits, decimalIndex: product.numeral.indexOf('.')}
    };
    return {kind, operation: 'multiplication', work, methods: [{decimalPlaces: totalScale}, {decimalPlaces: multiplier.scale}]};
}

const quotientCoefficients = [36, 37, 38, 39, 41, 42, 43, 44, 45, 46, 47, 48, 49] as const;

export function divisionMethodComparison(): DecimalMethodComparisonProblem {
    const divisorCoefficient = randomInteger(6, 9);
    const quotientCoefficient = pick(quotientCoefficients.filter(coefficient => divisorCoefficient * coefficient % 10 !== 0));
    const coefficient = divisorCoefficient * quotientCoefficient;
    const dividend = exactDecimal(coefficient, 3);
    const divisor = exactDecimal(divisorCoefficient, 2);
    const normalizedDividend = exactDecimal(coefficient, 1);
    const quotient = exactDecimal(quotientCoefficient, 1);
    const decimalIndex = normalizedDividend.numeral.indexOf('.');
    const sourceDigits = [...normalizedDividend.numeral.replace('.', '')].map(Number);
    // The chosen quotient lies between 3 and 5, so the first digit requires all integer places.
    const firstColumn = decimalIndex - 1;
    const source = {sourceDigits, decimalIndex, firstColumn, divisor: BigInt(divisorCoefficient)};
    const ones = decimalDivisionStep(source, firstColumn, 0n, Number);
    const tenths = decimalDivisionStep(source, decimalIndex, BigInt(ones.remainder), Number);
    const work: DecimalStandardDivisionProblem = {
        kind: 'decimal-standard-division', base: 10, dividend, divisor, quotient, sourceDigits, decimalIndex,
        normalization: {shiftPlaces: 2, powerOfTen: 100, dividend: normalizedDividend, divisor: divisorCoefficient},
        quotientStartColumn: firstColumn, quotientDigits: [ones.quotientDigit, tenths.quotientDigit], steps: [ones, tenths]
    };
    return {kind, operation: 'division', work, methods: [
        {dividend: normalizedDividend, divisor: divisorCoefficient}, {dividend, divisor: divisorCoefficient}
    ]};
}
