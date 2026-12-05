import {GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {
    FractionArithmeticOperation,
    FractionArithmeticProblem,
    FractionBinaryOperationProblem,
    FractionDecompositionProblem,
    FractionParts,
    LikeDenominatorFractionValue,
    MixedFractionOperationProblem,
    MixedFractionValue,
    TenthsHundredthsAdditionProblem,
    UnlikeFractionOperand,
    UnlikeFractionOperationProblem,
    UnlikeMixedOperationProblem,
    UnitFractionMultipleProblem,
    WholeNumberFractionProductProblem
} from '../../../types/problems.ts';
import {binaryFractionCases, fractionDecompositionCases, mixedFractionCases, unlikeArithmeticMaximum,
    validateFractionArithmeticRange, wholeFractionProductCases, type BinaryFractionCase, type DecompositionCase,
    type MixedCase, type ProductCase} from './numeric-domain.ts';
import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';

const DENOMINATORS = [2, 3, 4, 6, 8] as const satisfies readonly FractionParts[];

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

const weighted = <T extends {weight: number}>(rows: readonly T[]): T => {
    if (!rows.length) throw new GeneratorValidationError('fraction-arithmetic', 'No source cases support this task and canonical range.');
    let remaining = random() * rows.reduce((sum, row) => sum + row.weight, 0);
    return rows.find(row => (remaining -= row.weight) < 0) ?? rows[rows.length - 1]!;
};

const makeFraction = (
    numerator: number,
    denominator: FractionParts
): LikeDenominatorFractionValue => ({numerator, denominator});

const makeMixed = (
    whole: number,
    numerator: number,
    denominator: FractionParts
): MixedFractionValue => ({whole, numerator, denominator});

const improperNumerator = (value: MixedFractionValue): number =>
    value.whole * value.denominator + value.numerator;

const makeMixedFromImproper = (
    numerator: number,
    denominator: FractionParts
): MixedFractionValue => makeMixed(
    Math.floor(numerator / denominator),
    numerator % denominator,
    denominator
);

const TENTHS_HUNDREDTHS_ADDITION_SAMPLES = Array.from({length: 9}, (_, index) => index + 1)
    .flatMap(tenthsNumerator => {
        const maximumHundredths = 100 - tenthsNumerator * 10;
        return Array.from({length: maximumHundredths}, (_, hundredthsIndex) => ({
            tenthsNumerator,
            hundredthsNumerator: hundredthsIndex + 1
        }));
    });

const tenthsHundredthsAddition = (
    {tenthsNumerator, hundredthsNumerator}: typeof TENTHS_HUNDREDTHS_ADDITION_SAMPLES[number]
): TenthsHundredthsAdditionProblem => {
    const convertedNumerator = tenthsNumerator * 10;
    return {
        task: 'tenths-hundredths-addition',
        operation: 'addition',
        denominator: 100,
        sharedWhole: 1,
        firstTenths: {numerator: tenthsNumerator, denominator: 10},
        secondHundredths: {numerator: hundredthsNumerator, denominator: 100},
        convertedFirst: {numerator: convertedNumerator, denominator: 100},
        result: {numerator: convertedNumerator + hundredthsNumerator, denominator: 100},
        conversionFactor: 10
    };
};

export const generateTenthsHundredthsAddition = () => tenthsHundredthsAddition(pick(TENTHS_HUNDREDTHS_ADDITION_SAMPLES));

const unitFractionMultiple = ({denominator, wholeFactor}: ProductCase): UnitFractionMultipleProblem => {
    return {
        task: 'unit-fraction-multiple',
        operation: 'multiplication',
        denominator,
        sharedWhole: 1,
        wholeFactor,
        unitFraction: makeFraction(1, denominator),
        product: makeFraction(wholeFactor, denominator)
    };
};

export const generateUnitFractionMultiple = (range: CanonicalNumericRange) =>
    unitFractionMultiple(weighted(wholeFractionProductCases('unit', range)));

const wholeNumberFractionProduct = (sample: ProductCase): WholeNumberFractionProductProblem => {
    return {
        task: 'whole-number-fraction-product',
        operation: 'multiplication',
        denominator: sample.denominator,
        sharedWhole: 1,
        wholeFactor: sample.wholeFactor,
        fractionFactor: makeFraction(sample.fractionNumerator, sample.denominator),
        product: makeFraction(sample.productNumerator, sample.denominator)
    };
};

export const generateWholeNumberFractionProduct = (kind: 'proper' | 'improper', range: CanonicalNumericRange) =>
    wholeNumberFractionProduct(weighted(wholeFractionProductCases(kind, range)));

const binaryOperation = (
    operation: FractionArithmeticOperation, {denominator, firstNumerator, secondNumerator}: BinaryFractionCase
): FractionBinaryOperationProblem => ({
    task: 'fraction-operation',
    operation,
    sharedWhole: 1,
    denominator,
    first: makeFraction(firstNumerator, denominator),
    second: makeFraction(secondNumerator, denominator),
    result: makeFraction(operation === 'addition' ? firstNumerator + secondNumerator : firstNumerator - secondNumerator, denominator)
});

export const generateBinaryOperation = (operation: FractionArithmeticOperation, range: CanonicalNumericRange) =>
    binaryOperation(operation, weighted(binaryFractionCases(operation, range)));

const decompositionTerms = (
    sourceKind: 'proper' | 'mixed',
    totalNumerator: number,
    denominator: FractionParts
): [number[], number[]] => sourceKind === 'proper'
    ? [[1, totalNumerator - 1], [1, 1, totalNumerator - 2]]
    : [[1, totalNumerator - 1], [denominator, denominator, totalNumerator - 2 * denominator]];

const decomposition = (
    sourceKind: 'proper' | 'mixed', {denominator, sourceNumerator}: DecompositionCase
): FractionDecompositionProblem => {
    const source = sourceKind === 'mixed'
        ? {kind: 'mixed' as const, value: makeMixed(2, sourceNumerator - 2 * denominator, denominator)}
        : {kind: 'proper' as const, value: makeFraction(sourceNumerator, denominator)};
    const totalNumerator = source.kind === 'mixed'
        ? improperNumerator(source.value)
        : source.value.numerator;
    const [firstTerms, secondTerms] = decompositionTerms(
        sourceKind,
        totalNumerator,
        denominator
    );
    const makeTerms = (numerators: number[]) => ({
        terms: numerators.map(numerator => makeFraction(numerator, denominator))
    });
    return {
        task: 'decompose',
        operation: 'addition',
        denominator,
        sharedWhole: 1,
        source,
        decompositions: [makeTerms(firstTerms), makeTerms(secondTerms)]
    };
};

export const generateDecomposition = (kind: 'proper' | 'mixed', range: CanonicalNumericRange) =>
    decomposition(kind, weighted(fractionDecompositionCases(kind, range)));

const mixedSample = (
    operation: FractionArithmeticOperation, {denominator, firstNumerator, secondNumerator}: MixedCase
): Pick<MixedFractionOperationProblem, 'denominator' | 'first' | 'second' | 'result'> => {
    if (operation === 'addition') {
        const first = makeMixed(1, firstNumerator, denominator);
        const second = makeMixed(1, secondNumerator, denominator);
        return {
            denominator,
            first,
            second,
            result: makeMixedFromImproper(
                improperNumerator(first) + improperNumerator(second),
                denominator
            )
        };
    }

    const first = makeMixed(2, firstNumerator, denominator);
    const second = makeMixed(1, secondNumerator, denominator);
    return {
        denominator,
        first,
        second,
        result: makeMixedFromImproper(
            improperNumerator(first) - improperNumerator(second),
            denominator
        )
    };
};

const mixedOperation = (
    operation: FractionArithmeticOperation, sample: MixedCase
): MixedFractionOperationProblem => ({
    task: 'mixed-operation',
    operation,
    sharedWhole: 1,
    ...mixedSample(operation, sample)
});

export const generateMixedOperation = (operation: FractionArithmeticOperation, range: CanonicalNumericRange) =>
    mixedOperation(operation, weighted(mixedFractionCases(operation, range)));

type UnlikeFractionSample = Readonly<{
    first: UnlikeFractionOperand;
    second: UnlikeFractionOperand;
    commonDenominator: number;
}>;
type UnlikeMixedSample = Readonly<{
    first: MixedFractionValue;
    second: MixedFractionValue;
    commonDenominator: number;
}>;
type FractionProfile = 'proper' | 'improper' | 'nonleast';
type MixedProfile = 'straight' | 'regroup' | 'nonleast';

const FRACTION_PROFILES: readonly FractionProfile[] = ['proper', 'improper', 'nonleast'];
const MIXED_PROFILES: readonly MixedProfile[] = ['straight', 'regroup', 'nonleast'];

const gcd = (first: number, second: number): number => {
    let a = first;
    let b = second;
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
};

const commonDenominators = (first: FractionParts, second: FractionParts): number[] => {
    const least = first * second / gcd(first, second);
    return [least, 2 * least].filter(value => value <= 24);
};

const validUnlikeDenominators = (
    first: FractionParts,
    second: FractionParts,
    common: number
): boolean => DENOMINATORS.includes(first)
    && DENOMINATORS.includes(second)
    && first !== second
    && Number.isSafeInteger(common)
    && common >= 2 && common <= 24
    && common % first === 0 && common % second === 0;

const validUnlikeOperation = (operation: string): operation is FractionArithmeticOperation =>
    operation === 'addition' || operation === 'subtraction';

const conversion = (whole: number, numerator: number, denominator: FractionParts,
    commonDenominator: number) => {
    const factor = commonDenominator / denominator;
    return {
        factor,
        fractionalNumeratorAtCommonDenominator: numerator * factor,
        improperNumeratorAtCommonDenominator: (whole * denominator + numerator) * factor
    };
};

/** Retain both original denominators and every exact equivalent-fraction factor. */
export function createUnlikeFractionOperationProblem(
    operation: FractionArithmeticOperation,
    first: UnlikeFractionOperand,
    second: UnlikeFractionOperand,
    commonDenominator: number
): UnlikeFractionOperationProblem | null {
    if (!validUnlikeOperation(operation) || !first || !second
        || !validUnlikeDenominators(first.denominator, second.denominator, commonDenominator)
        || !Number.isSafeInteger(first.numerator) || !Number.isSafeInteger(second.numerator)
        || first.numerator < 1 || second.numerator < 1
        || first.numerator >= 2 * first.denominator
        || second.numerator >= 2 * second.denominator) return null;
    const firstConversion = conversion(0, first.numerator, first.denominator, commonDenominator);
    const secondConversion = conversion(0, second.numerator, second.denominator, commonDenominator);
    const numerator = operation === 'addition'
        ? firstConversion.improperNumeratorAtCommonDenominator
            + secondConversion.improperNumeratorAtCommonDenominator
        : firstConversion.improperNumeratorAtCommonDenominator
            - secondConversion.improperNumeratorAtCommonDenominator;
    if (numerator < 0) return null;
    const reduction = gcd(numerator, commonDenominator);
    return {
        task: 'unlike-fraction-operation', operation, sharedWhole: 1,
        first, second, commonDenominator, firstConversion, secondConversion,
        resultAtCommonDenominator: {numerator, denominator: commonDenominator},
        result: {numerator: numerator / reduction, denominator: commonDenominator / reduction},
        storyContext: 'route-length'
    };
}

/** Convert normalized mixed operands through improper fractions before arithmetic. */
export function createUnlikeMixedOperationProblem(
    operation: FractionArithmeticOperation,
    first: MixedFractionValue,
    second: MixedFractionValue,
    commonDenominator: number
): UnlikeMixedOperationProblem | null {
    if (!validUnlikeOperation(operation) || !first || !second
        || !validUnlikeDenominators(first.denominator, second.denominator, commonDenominator)
        || !Number.isSafeInteger(first.whole) || !Number.isSafeInteger(second.whole)
        || first.whole < 1 || second.whole < 1 || first.whole > 2 || second.whole > 2
        || !Number.isSafeInteger(first.numerator) || !Number.isSafeInteger(second.numerator)
        || first.numerator < 1 || second.numerator < 1
        || first.numerator >= first.denominator || second.numerator >= second.denominator) return null;
    const firstConversion = conversion(
        first.whole, first.numerator, first.denominator, commonDenominator
    );
    const secondConversion = conversion(
        second.whole, second.numerator, second.denominator, commonDenominator
    );
    const numerator = operation === 'addition'
        ? firstConversion.improperNumeratorAtCommonDenominator
            + secondConversion.improperNumeratorAtCommonDenominator
        : firstConversion.improperNumeratorAtCommonDenominator
            - secondConversion.improperNumeratorAtCommonDenominator;
    if (numerator < 0) return null;
    const whole = Math.floor(numerator / commonDenominator);
    const fractionNumerator = numerator % commonDenominator;
    const reduction = gcd(fractionNumerator, commonDenominator);
    return {
        task: 'unlike-mixed-operation', operation, sharedWhole: 1,
        first, second, commonDenominator, firstConversion, secondConversion,
        resultAtCommonDenominator: {numerator, denominator: commonDenominator},
        result: {
            whole,
            numerator: fractionNumerator / reduction,
            denominator: commonDenominator / reduction
        },
        storyContext: 'route-length'
    };
}

const fractionPools: Record<FractionArithmeticOperation, Record<FractionProfile, UnlikeFractionSample[]>> = {
    addition: {proper: [], improper: [], nonleast: []},
    subtraction: {proper: [], improper: [], nonleast: []}
};
const mixedPools: Record<FractionArithmeticOperation, Record<MixedProfile, UnlikeMixedSample[]>> = {
    addition: {straight: [], regroup: [], nonleast: []},
    subtraction: {straight: [], regroup: [], nonleast: []}
};

// Enumerated candidates keep every sample positive and within a few reference
// wholes, while allowing either an LCM or a valid larger common denominator.
for (const firstDenominator of DENOMINATORS) {
    for (const secondDenominator of DENOMINATORS) {
        if (firstDenominator === secondDenominator) continue;
        const least = firstDenominator * secondDenominator
            / gcd(firstDenominator, secondDenominator);
        for (const commonDenominator of commonDenominators(firstDenominator, secondDenominator)) {
            for (let firstNumerator = 1; firstNumerator < 2 * firstDenominator; firstNumerator++) {
                for (let secondNumerator = 1; secondNumerator < 2 * secondDenominator; secondNumerator++) {
                    const first = makeFraction(firstNumerator, firstDenominator);
                    const second = makeFraction(secondNumerator, secondDenominator);
                    const firstAtCommon = firstNumerator * commonDenominator / firstDenominator;
                    const secondAtCommon = secondNumerator * commonDenominator / secondDenominator;
                    for (const operation of ['addition', 'subtraction'] as const) {
                        const total = operation === 'addition'
                            ? firstAtCommon + secondAtCommon : firstAtCommon - secondAtCommon;
                        if (total <= 0 || total > 3 * commonDenominator) continue;
                        const sample = {first, second, commonDenominator};
                        if (firstNumerator < firstDenominator
                            && secondNumerator < secondDenominator) {
                            fractionPools[operation].proper.push(sample);
                        } else {
                            fractionPools[operation].improper.push(sample);
                        }
                        if (commonDenominator > least) {
                            fractionPools[operation].nonleast.push(sample);
                        }
                    }
                }
            }
            for (let firstNumerator = 1; firstNumerator < firstDenominator; firstNumerator++) {
                for (let secondNumerator = 1; secondNumerator < secondDenominator; secondNumerator++) {
                    for (const operation of ['addition', 'subtraction'] as const) {
                        const first = makeMixed(operation === 'addition' ? 1 : 2,
                            firstNumerator, firstDenominator);
                        const second = makeMixed(1, secondNumerator, secondDenominator);
                        const firstPartAtCommon = firstNumerator * commonDenominator / firstDenominator;
                        const secondPartAtCommon = secondNumerator * commonDenominator / secondDenominator;
                        const firstAtCommon = first.whole * commonDenominator + firstPartAtCommon;
                        const secondAtCommon = second.whole * commonDenominator + secondPartAtCommon;
                        const total = operation === 'addition'
                            ? firstAtCommon + secondAtCommon : firstAtCommon - secondAtCommon;
                        if (total <= 0 || total > 4 * commonDenominator) continue;
                        const sample = {first, second, commonDenominator};
                        const regroup = operation === 'addition'
                            ? firstPartAtCommon + secondPartAtCommon >= commonDenominator
                            : firstPartAtCommon < secondPartAtCommon;
                        mixedPools[operation][regroup ? 'regroup' : 'straight'].push(sample);
                        if (commonDenominator > least) mixedPools[operation].nonleast.push(sample);
                    }
                }
            }
        }
    }
}

/** Preserve overlapping original pool paths when conditioning on an evidenced input class. */
export function unlikeFractionMagnitudeRows(operation: FractionArithmeticOperation, magnitude?: 'proper' | 'improper', range?: CanonicalNumericRange) {
    if (range) validateFractionArithmeticRange(range);
    return FRACTION_PROFILES.map(profile => {
            const original = fractionPools[operation][profile];
            const retained = original.filter(candidate => {
                const proper = candidate.first.numerator < candidate.first.denominator
                    || candidate.second.numerator < candidate.second.denominator;
                const maximum = unlikeArithmeticMaximum(operation, candidate.first, candidate.second, candidate.commonDenominator);
                return (!magnitude || proper === (magnitude === 'proper'))
                    && (!range || maximum <= range.max && maximum > range.maximumAbove);
            });
            return {profile, originalCount: original.length, retained, weight: retained.length / original.length};
        }).filter(pool => pool.retained.length > 0);
}

/** Keep the straight/regroup/nonleast overlap with its original pool mass. */
export function unlikeMixedRangeRows(operation: FractionArithmeticOperation, range?: CanonicalNumericRange) {
    if (range) validateFractionArithmeticRange(range);
    return MIXED_PROFILES.map(profile => {
        const original = mixedPools[operation][profile];
        const retained = original.filter(candidate => {
            const maximum = unlikeArithmeticMaximum(operation, candidate.first, candidate.second, candidate.commonDenominator);
            return !range || maximum <= range.max && maximum > range.maximumAbove;
        });
        return {profile, originalCount: original.length, retained, weight: retained.length / original.length};
    }).filter(pool => pool.retained.length > 0);
}

export const generateUnlikeFractionOperation = (
    operation: FractionArithmeticOperation,
    magnitude?: 'proper' | 'improper', range?: CanonicalNumericRange
): UnlikeFractionOperationProblem => {
    let sample: UnlikeFractionSample;
    if (magnitude || range) {
        const pools = unlikeFractionMagnitudeRows(operation, magnitude, range);
        if (!pools.length) throw new GeneratorValidationError('fraction-arithmetic', 'No unlike source cases support this canonical range.');
        let position = random() * pools.reduce((sum, pool) => sum + pool.weight, 0);
        const pool = pools.find(candidate => (position -= candidate.weight) < 0) ?? pools[pools.length - 1]!;
        sample = pick(pool.retained);
    } else sample = pick(fractionPools[operation][pick(FRACTION_PROFILES)]);
    return createUnlikeFractionOperationProblem(
        operation, sample.first, sample.second, sample.commonDenominator
    )!;
};

export const generateUnlikeMixedOperation = (
    operation: FractionArithmeticOperation, range?: CanonicalNumericRange
): UnlikeMixedOperationProblem => {
    const sample = range ? pick(weighted(unlikeMixedRangeRows(operation, range)).retained)
        : pick(mixedPools[operation][pick(MIXED_PROFILES)]);
    return createUnlikeMixedOperationProblem(
        operation, sample.first, sample.second, sample.commonDenominator
    )!;
};

/** Preserve every path, including a candidate reached through two original unlike-denominator pools. */
export function fractionArithmeticCases(task: string, operation: FractionArithmeticOperation, range: CanonicalNumericRange):
    {data: FractionArithmeticProblem; weight: number}[] {
    if (task === 'tenths-hundredths-addition') return TENTHS_HUNDREDTHS_ADDITION_SAMPLES
        .map(row => ({data: tenthsHundredthsAddition(row), weight: 1}));
    if (task === 'fraction-operation') return binaryFractionCases(operation, range)
        .map(row => ({data: binaryOperation(operation, row), weight: row.weight}));
    if (task === 'decompose-proper' || task === 'decompose-mixed') {
        const kind = task === 'decompose-proper' ? 'proper' : 'mixed';
        return fractionDecompositionCases(kind, range).map(row => ({data: decomposition(kind, row), weight: row.weight}));
    }
    if (task === 'mixed-operation') return mixedFractionCases(operation, range)
        .map(row => ({data: mixedOperation(operation, row), weight: row.weight}));
    if (task === 'unit-fraction-multiple') return wholeFractionProductCases('unit', range)
        .map(row => ({data: unitFractionMultiple(row), weight: row.weight}));
    if (task.startsWith('whole-number-fraction-product-')) return wholeFractionProductCases(task.endsWith('-improper') ? 'improper' : 'proper', range)
        .map(row => ({data: wholeNumberFractionProduct(row), weight: row.weight}));
    if (task.startsWith('unlike-mixed-')) return unlikeMixedRangeRows(operation, range)
        .flatMap(pool => pool.retained.map(row => ({data: createUnlikeMixedOperationProblem(operation, row.first, row.second, row.commonDenominator)!,
            weight: 1 / pool.originalCount})));
    if (task.startsWith('unlike-fraction-')) return unlikeFractionMagnitudeRows(operation,
        task === 'unlike-fraction-operation' ? undefined : task.includes('-improper') ? 'improper' : 'proper', range)
        .flatMap(pool => pool.retained.map(row => ({data: createUnlikeFractionOperationProblem(operation, row.first, row.second, row.commonDenominator)!,
            weight: 1 / pool.originalCount})));
    return [];
}
