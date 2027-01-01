export type ArithmeticOperation = 'addition' | 'subtraction' | 'multiplication' | 'division';

export type ArithmeticAdaptiveStrategyKind = 'complete-ten' | 'add-by-compensation'
    | 'subtract-by-counting-up' | 'subtract-by-equal-adjustment'
    | 'multiply-by-distribution' | 'multiply-by-doubling-and-halving'
    | 'divide-by-splitting' | 'divide-by-scaling';

/** An original calculation and one operand-appropriate, mathematically equivalent rewrite. */
export type ArithmeticAdaptiveStrategyProblem = {
    kind: 'arithmetic-adaptive-strategy';
    operation: ArithmeticOperation;
    operands: readonly [number, number];
    result: number;
    strategy: ArithmeticAdaptiveStrategyKind;
    rewrite: NumericalExpressionNode;
};

/**
 * A numerical expression with mathematical grouping independent of its displayed delimiter.
 * Every value is exact: operation values equal the result of their children, and a group
 * has the same value as its enclosed expression. Generators select representable results.
 */
export type NumericalExpressionNode =
    | {kind: 'number'; value: number}
    | {
        kind: 'operation';
        operation: ArithmeticOperation;
        left: NumericalExpressionNode;
        right: NumericalExpressionNode;
        value: number;
    }
    | {kind: 'group'; expression: NumericalExpressionNode; value: number};

/** Written numerical structure: only literals have values; no operation is evaluated. */
export type NumericalExpressionStructureNode =
    | {kind: 'number'; value: number}
    | {kind: 'operation'; operation: ArithmeticOperation;
        left: NumericalExpressionStructureNode; right: NumericalExpressionStructureNode}
    | {kind: 'group'; expression: NumericalExpressionStructureNode};

/** A mathematical expression and optional structural factor relation, without calculated values. */
export type NumericalExpressionStructureProblem = {
    expression: NumericalExpressionStructureNode;
    multiplicativeComparison?: {reference: NumericalExpressionStructureNode; factor: number};
};

/**
 * Exact numerical calculation data, including each operation's result.
 * When present, the expression is structurally `factor` times `reference`; their exact
 * values must satisfy that relation without requiring either value to be shown to a learner.
 */
export type NumericalExpressionProblem = {
    expression: NumericalExpressionNode;
    multiplicativeComparison?: {
        reference: NumericalExpressionNode;
        factor: number;
    };
};

type EqualValueCompositeTerm = Extract<NumericalExpressionNode, {kind: 'operation'}>;

/** Two distinct terms with the same value and an outer addition made easier by replacement. */
export type EqualValueExpressionProblem = Readonly<{
    kind: 'equal-value-expressions';
    terms: readonly [EqualValueCompositeTerm, EqualValueCompositeTerm];
    addend: number;
    result: number;
}>;

type ArithmeticProblemBase = {
    operation: ArithmeticOperation;
    answer: number;
};

export type ArithmeticPairProblem = ArithmeticProblemBase & {
    num1: number;
    num2: number;
    num3?: undefined;
    propertyLaw?: undefined;
    blankPart?: undefined;
};

/** Object ids refer to the same items wherever they occur in the initial, changed and result sets. */
export type AdditiveChangeProblem = Readonly<{
    kind: 'additive-change';
    operation: 'addition' | 'subtraction';
    initialObjectIds: readonly number[];
    changedObjectIds: readonly number[];
    resultObjectIds: readonly number[];
}>;

export type ArithmeticTraceLine = {
    operands: readonly [number, number];
    result: number;
};

/** A candidate result and the exact calculation that checks it by recovering the first operand. */
export type ArithmeticInverseCheckProblem = {
    kind: 'arithmetic-inverse-check';
    operation: ArithmeticOperation;
    operands: readonly [number, number];
    candidate: number;
    inverse: ArithmeticTraceLine & {operation: ArithmeticOperation};
};

export type ArithmeticTraceDefect =
    | 'uncompensated-addend-increase'
    | 'unmatched-minuend-increase'
    | 'incorrect-halving-of-factor'
    | 'incorrect-halving-of-divisor';

/** Each line evaluates exactly. The flawed line is the first invalid rewrite of the original. */
export type ArithmeticErrorRepairProblem = {
    kind: 'arithmetic-error-trace';
    operation: ArithmeticOperation;
    original: ArithmeticTraceLine;
    validRewrite: ArithmeticTraceLine;
    flawedRewrite: ArithmeticTraceLine;
    correctedRewrite: ArithmeticTraceLine;
    verification: ArithmeticTraceLine;
    defect: ArithmeticTraceDefect;
};

export type ArithmeticTripleProblem = ArithmeticProblemBase & {
    num1: number;
    num2: number;
    num3: number;
    propertyLaw?: 'commutative' | 'associative' | 'distributive';
    combinedFactor?: number;
    partialProducts?: [number, number];
    blankPart?: undefined;
};

/**
 * The same three addends or factors under a change of order or grouping.
 * Commutative witnesses have distinct first and last values to make the swap visible.
 */
export type ArithmeticReorderingPropertyProblem = {
    operation: 'addition' | 'multiplication';
    propertyLaw: 'commutative' | 'associative';
    num1: number;
    num2: number;
    num3: number;
    answer: number;
};

/** A product of a sum, its two partial products, and their common total. */
export type ArithmeticDistributivePropertyProblem = {
    operation: 'multiplication';
    propertyLaw: 'distributive';
    num1: number;
    num2: number;
    num3: number;
    combinedFactor: number;
    partialProducts: [number, number];
    answer: number;
};

export type ArithmeticPropertyProblem = ArithmeticReorderingPropertyProblem | ArithmeticDistributivePropertyProblem;

export type ArithmeticFourProblem = ArithmeticProblemBase & {
    num1: number;
    num2: number;
    num3: number;
    num4: number;
    propertyLaw?: undefined;
    blankPart?: undefined;
};

/** Shared payload accepted by arithmetic views that render both pairs and triples. */
export type ArithmeticProblem = ArithmeticPairProblem | ArithmeticTripleProblem | ArithmeticFourProblem;

export type ArithmeticMethodKind = 'place-value-sums' | 'place-value-differences' | 'round-and-compensate'
    | 'partial-products' | 'partial-quotients' | 'successive-division';

export type ArithmeticMethod = {
    kind: ArithmeticMethodKind;
    /** Each exact expression evaluates to the operand being decomposed, regrouped or rewritten. */
    rewrites: readonly NumericalExpressionNode[];
    /** Exact evaluation of the same original calculation after those rewrites. */
    expression: NumericalExpressionNode;
};

export type ArithmeticMethodPairProblem = {
    kind: 'arithmetic-method-pair';
    operation: ArithmeticOperation;
    operands: readonly [number, number];
    result: number;
    methods: readonly [ArithmeticMethod, ArithmeticMethod];
};

export type StandardAlgorithmOperation = 'addition' | 'subtraction';

export type StandardAlgorithmColumnStep = {
    placeValue: 1 | 10 | 100 | 1000 | 10000 | 100000;
    topDigit: number;
    bottomDigit: number;
    regroupIn: 0 | 1;
    regroupOut: 0 | 1;
    workingValue: number;
    resultDigit: number;
};

export type StandardAlgorithmProblem = {
    task: 'standard-algorithm';
    operation: StandardAlgorithmOperation;
    topValue: number;
    bottomValue: number;
    result: number;
    columns: readonly StandardAlgorithmColumnStep[];
};

export type KnownFactDerivationStrategy =
    | 'commutative'
    | 'associative'
    | 'inverse-division'
    | 'place-value-scaling';

export type KnownMultiplicationFact = {
    firstFactor: number;
    secondFactor: number;
    product: number;
};

export type KnownFactDerivationProblem = {
    strategy: KnownFactDerivationStrategy;
    operation: 'multiplication' | 'division';
    knownFact: KnownMultiplicationFact;
    derivedOperands: readonly [number, number] | readonly [number, number, number];
    answer: number;
};

/** Both equations use the same operation. Powers record the decimal shifts of their operands and result. */
export type ScaledArithmeticFactProblem = {
    strategy: 'scaled-fact-transfer';
    operation: ArithmeticOperation;
    knownFact: {operands: readonly [number, number]; result: number};
    derivedOperands: readonly [number, number];
    answer: number;
    placeShifts: readonly [number, number, number];
};

export type IntegerAddSubtractStrategy =
    | 'addition-counting-on'
    | 'subtraction-counting-back'
    | 'addition-make-ten'
    | 'addition-near-doubles'
    | 'addition-compensation'
    | 'subtraction-compensation'
    | 'subtraction-make-ten'
    | 'subtraction-think-addition';

export type IntegerAddSubtractStrategyStep = {
    kind: 'decomposition';
    whole: number;
    parts: readonly [number, number];
} | {
    kind: 'operation';
    operation: 'addition' | 'subtraction';
    leftOperand: number;
    rightOperand: number;
    result: number;
};

type IntegerAddSubtractStrategyEvidence<TStrategy extends IntegerAddSubtractStrategy> = {
    task: 'integer-add-subtract-strategy';
    strategy: TStrategy;
    operation: 'addition' | 'subtraction';
    leftOperand: number;
    rightOperand: number;
    answer: number;
    adjustment: number;
    steps: readonly IntegerAddSubtractStrategyStep[];
};

export type AdditionCountingOnProblem = IntegerAddSubtractStrategyEvidence<'addition-counting-on'>;
export type SubtractionCountingBackProblem = IntegerAddSubtractStrategyEvidence<'subtraction-counting-back'>;
export type AdditionMakeTenProblem = IntegerAddSubtractStrategyEvidence<'addition-make-ten'>;
export type AdditionNearDoublesProblem = IntegerAddSubtractStrategyEvidence<'addition-near-doubles'>;
export type AdditionCompensationProblem = IntegerAddSubtractStrategyEvidence<'addition-compensation'>;
export type SubtractionCompensationProblem = IntegerAddSubtractStrategyEvidence<'subtraction-compensation'>;
export type SubtractionMakeTenProblem = IntegerAddSubtractStrategyEvidence<'subtraction-make-ten'>;
export type SubtractionThinkAdditionProblem = IntegerAddSubtractStrategyEvidence<'subtraction-think-addition'> & {
    /** A supplied whole–part equality in the direct additive fact profile. */
    knownAdditionFact?: Readonly<{firstAddend: number; secondAddend: number; sum: number}>;
};

export type IntegerFlexibleStrategyProblem =
    | AdditionMakeTenProblem
    | AdditionNearDoublesProblem
    | AdditionCompensationProblem
    | SubtractionCompensationProblem
    | SubtractionMakeTenProblem
    | SubtractionThinkAdditionProblem;

export type IntegerAddSubtractStrategyProblem =
    | AdditionCountingOnProblem
    | SubtractionCountingBackProblem
    | IntegerFlexibleStrategyProblem;

export type MultiplicativeComparisonProblem = {
    referenceQuantity: number;
    scaleFactor: number;
    comparedQuantity: number;
} & ({operation: 'multiplication'} | {operation: 'division'; divisorRole: 'reference' | 'scale-factor'});

export type MultiplicationPlaceValuePart = {
    digit: number;
    placeValue: 1 | 10 | 100 | 1000;
    value: number;
};

export type MultiplicationOperandDecomposition = {
    operand: number;
    parts: readonly MultiplicationPlaceValuePart[];
};

export type MultiplicationPartialProduct = {
    largestPart: MultiplicationPlaceValuePart;
    smallestPart: MultiplicationPlaceValuePart;
    product: number;
};

export type MultiDigitMultiplicationProblem = {
    task: 'multi-digit-multiplication';
    largestOperand: number;
    smallestOperand: number;
    largestOperandDigits: 1 | 2 | 3 | 4;
    smallestOperandDigits: 1 | 2;
    largestDecomposition: MultiplicationOperandDecomposition;
    smallestDecomposition: MultiplicationOperandDecomposition;
    partialProducts: readonly MultiplicationPartialProduct[];
    product: number;
};

export type DividendPartition = {
    dividend: number;
    quotient: number;
};

export type DividendPartitioningProblem = {
    kind: 'dividend-partitioning';
    dividend: number;
    divisor: number;
    quotient: number;
    /** Two positive parts that are both exact multiples of the shared divisor. */
    parts: readonly [DividendPartition, DividendPartition];
};

/** One multiplicand digit multiplied by one multiplier digit, right to left. */
export type StandardMultiplicationDigitStep = {
    /** Zero-based decimal place in the unshifted partial product. */
    placeIndex: number;
    multiplicandDigit: number;
    carryIn: number;
    /** multiplicandDigit * the row's multiplierDigit + carryIn. */
    workingValue: number;
    resultDigit: number;
    carryOut: number;
};

/** One conventional partial-product row, including rows for zero multiplier digits. */
export type StandardMultiplicationPartialRow = {
    /** Zero-based decimal place of this digit in the multiplier. */
    shiftPlaces: number;
    multiplierDigit: number;
    /** One step per multiplicand digit, ordered from ones to highest place. */
    columns: readonly StandardMultiplicationDigitStep[];
    /** Carry after the highest multiplicand digit; the leading digit when nonzero. */
    leadingCarry: number;
    unshiftedProduct: number;
    alignedProduct: number;
};

/** One column in the sum of the place-aligned partial-product rows. */
export type StandardMultiplicationSumColumn = {
    placeIndex: number;
    /** One digit per partial row, in the same order as partialRows. */
    addendDigits: readonly number[];
    carryIn: number;
    workingValue: number;
    resultDigit: number;
    carryOut: number;
};

/**
 * Exact conventional vertical multiplication of positive whole-number factors.
 * The multiplicand has 2–4 digits, the multiplier has 2–3, and both are at least 10.
 * All values are safe integers. partialRows are ordered by multiplier digits from
 * ones upward, including zero digits; row j has shiftPlaces = j and multiplierDigit
 * = floor(multiplier / 10^j) % 10. Each row's columns run from ones upward with
 * carryIn initially zero and then equal to the preceding carryOut. Each step has
 * workingValue = multiplicandDigit * multiplierDigit + carryIn,
 * resultDigit = workingValue % 10, and carryOut = floor(workingValue / 10).
 * leadingCarry equals the final carryOut, unshiftedProduct equals multiplicand
 * times multiplierDigit, and alignedProduct = unshiftedProduct * 10^shiftPlaces.
 * sumColumns likewise run from ones upward with one column per product digit.
 * Each addend digit comes from its row's alignedProduct; carryIn starts at zero
 * and then equals the preceding carryOut. Each workingValue is carryIn plus
 * sum(addendDigits), with resultDigit = workingValue % 10 and carryOut =
 * floor(workingValue / 10). The result digits reconstruct product =
 * multiplicand * multiplier = sum(alignedProduct), and the final carryOut is zero.
 */
export type StandardMultiplicationProblem = {
    kind: 'whole-number-standard-multiplication';
    multiplicand: number;
    multiplier: number;
    product: number;
    partialRows: readonly StandardMultiplicationPartialRow[];
    sumColumns: readonly StandardMultiplicationSumColumn[];
};

/** The first case has the shortcut structure and the second requires the full written steps. */
export type WrittenAlgorithmChoiceProblem = {
    kind: 'written-algorithm-choice';
} & ({
    operation: StandardAlgorithmOperation;
    cases: readonly [StandardAlgorithmProblem, StandardAlgorithmProblem];
} | {
    operation: 'multiplication';
    cases: readonly [StandardMultiplicationProblem, StandardMultiplicationProblem];
});

/** One positional long-division subtraction, ending at the stated original dividend column. */
export type StandardDivisionStep = {
    columnIndex: number;
    placeValue: number;
    previousRemainder: number;
    /** The first step consumes a prefix; every subsequent step consumes one digit. */
    broughtDownDigits: readonly number[];
    partialDividend: number;
    quotientDigit: number;
    product: number;
    remainder: number;
    nextBringDown?: {sourceColumn: number; digit: number; partialDividend: number};
};

/**
 * Exact base-ten standard division of a multi-digit whole dividend by a positive
 * whole divisor. The first step consumes the shortest dividend prefix at least
 * the divisor, or all digits when the quotient is zero. Subsequent steps consume
 * every remaining digit, including after a zero remainder. A step's partial
 * dividend is previousRemainder * 10^broughtDownDigits.length plus those digits;
 * product = divisor * quotientDigit and remainder = partialDividend - product,
 * with 0 <= remainder < divisor. Steps and quotient digits have equal length;
 * quotientStartColumn is the first step's columnIndex. Written quotient digits
 * retain internal/trailing zeros and have no leading zero except the sole 0.
 * Place values are 10^(dividendDigits.length - 1 - columnIndex). The optional
 * nextBringDown records the next step's original source digit and partial value.
 * Globally dividend = divisor * quotient + remainder. All numbers are safe integers.
 */
export type StandardDivisionProblem = {
    kind: 'whole-number-standard-division';
    base: 10;
    dividend: number;
    divisor: number;
    quotient: number;
    remainder: number;
    dividendDigits: readonly number[];
    quotientStartColumn: number;
    quotientDigits: readonly number[];
    steps: readonly StandardDivisionStep[];
};

/**
 * Exact nonnegative base-ten value coefficient / 10^scale. Coefficient and scale
 * are safe integers, 0 <= scale <= 15 keeps decimal powers safe, and numeral is their exact positional spelling:
 * no scientific notation or redundant integer leading zeros, exactly scale
 * fractional digits, and an integer zero below one. Supplied trailing zeros remain.
 */
export type ExactDecimalValue = {
    coefficient: number;
    scale: number;
    numeral: string;
};

export type DecimalMethodComparisonProblem = import('./decimal-method-comparison.ts').DecimalMethodComparisonProblem;

/** One addition or subtraction column, ordered from the rightmost place upward. */
export type DecimalStandardAddSubtractColumn = {
    placeExponent: number;
    topDigit: number;
    bottomDigit: number;
    regroupIn: 0 | 1;
    regroupOut: 0 | 1;
    /** Addition: a+b+in. Subtraction: a-in+10*out, before subtracting b. */
    workingValue: number;
    resultDigit: number;
};

/**
 * Original decimal forms plus their common-scale alignment and complete column
 * trace. Alignment scale is max(original scales); coefficients/numerals append
 * zeros exactly. Result retains that scale. Columns cover every fractional place
 * and at least the ones place, all operand digits, and an addition overflow when
 * present. Regroup state connects adjacent columns and ends at zero. Subtraction
 * is nonnegative; workingValue is after borrowing and never a temporary -1.
 */
export type DecimalStandardAddSubtractProblem = {
    kind: 'decimal-standard-add-subtract';
    base: 10;
    operation: 'addition' | 'subtraction';
    top: ExactDecimalValue;
    bottom: ExactDecimalValue;
    result: ExactDecimalValue;
    alignment: {
        scale: number;
        topCoefficient: number;
        bottomCoefficient: number;
        topNumeral: string;
        bottomNumeral: string;
    };
    columns: readonly DecimalStandardAddSubtractColumn[];
};

/**
 * Full integer coefficient multiplication followed by exact decimal placement.
 * Operand digit arrays are minimal, most significant first (zero is [0]). Every
 * multiplier digit has a partial row, including zero digits; every multiplicand
 * digit has a carry step. The existing row/column arithmetic invariants apply
 * without the old whole-number operand-width restrictions. Sum columns cover
 * minimal unscaled-product digits (one column when zero). Product coefficient
 * equals unscaledProduct and its scale equals the sum of original scales.
 * Decimal-placement coefficientDigits are minimal; paddedDigits have at least
 * totalScale+1 positions and decimalIndex = paddedDigits.length-totalScale.
 */
export type DecimalStandardMultiplicationProblem = {
    kind: 'decimal-standard-multiplication';
    base: 10;
    multiplicand: ExactDecimalValue;
    multiplier: ExactDecimalValue;
    multiplicandDigits: readonly number[];
    multiplierDigits: readonly number[];
    product: ExactDecimalValue;
    unscaledProduct: number;
    partialRows: readonly StandardMultiplicationPartialRow[];
    sumColumns: readonly StandardMultiplicationSumColumn[];
    decimalPlacement: {
        totalScale: number;
        coefficientDigits: readonly number[];
        paddedDigits: readonly number[];
        decimalIndex: number;
    };
};

export type DecimalStandardDivisionStep = {
    endColumnIndex: number;
    quotientPlaceExponent: number;
    source: 'original' | 'extension-zero';
    previousRemainder: number;
    broughtDownDigits: readonly number[];
    partialDividend: number;
    quotientDigit: number;
    product: number;
    remainder: number;
};

/**
 * Exact terminating division, preserving original decimal forms. Both operands
 * are multiplied by 10^originalDivisor.scale; the normalized divisor is its
 * original positive coefficient. The normalized dividend can remain decimal.
 * sourceDigits spell that normalized dividend with the point omitted, retaining
 * its integer zero and supplied fractional zeros; decimalIndex counts integer
 * digits. The first step consumes the shortest integer prefix >= divisor, or
 * all integer digits with quotient 0. Later steps consume one original digit,
 * then extension zeros only when needed. All original digits are consumed even
 * after remainder 0. Step exponent is decimalIndex-1-endColumnIndex; each partial
 * equals previousRemainder*10^broughtDownDigits.length plus those digits, product
 * equals normalizedDivisor*quotientDigit, and remainder is partial-product in
 * [0,normalizedDivisor). The final remainder is 0. Quotient digits correspond
 * exactly to steps, including internal and decimal zeros; a below-one quotient
 * has a written ones-place 0. Quotient display scale retains original normalized
 * fractional precision or the greater precision needed for exact termination.
 * Every coefficient, power and integer working value in the payload is safe.
 */
export type DecimalStandardDivisionProblem = {
    kind: 'decimal-standard-division';
    base: 10;
    dividend: ExactDecimalValue;
    divisor: ExactDecimalValue;
    quotient: ExactDecimalValue;
    normalization: {
        shiftPlaces: number;
        powerOfTen: number;
        dividend: ExactDecimalValue;
        divisor: number;
    };
    sourceDigits: readonly number[];
    decimalIndex: number;
    quotientStartColumn: number;
    quotientDigits: readonly number[];
    steps: readonly DecimalStandardDivisionStep[];
};

export type RationalDecimalTraceEnd =
    | Readonly<{kind: 'terminating'}>
    | Readonly<{kind: 'recurring'; fractionalStart: number; cycleLength: number; repeatedRemainder: number}>;

/** Proper fraction, with the magnitude worked in base ten and the original sign retained separately. */
export type RationalDecimalTrace = Readonly<{
    fraction: SignedRational;
    sourceDigits: readonly number[];
    decimalIndex: number;
    quotientStartColumn: number;
    quotientDigits: readonly [0, ...number[]];
    steps: readonly [DecimalStandardDivisionStep, ...DecimalStandardDivisionStep[]];
    end: RationalDecimalTraceEnd;
}>;

/** Each sign profile always displays one terminating expansion and one recurring expansion. */
export type DecimalFractionConversion = Readonly<{
    multiplier: number;
    numeratorBeforeReduction: string;
    denominatorBeforeReduction: number;
}>;

export type RationalDecimalExpansionProblem = Readonly<{
    kind: 'rational-decimal-expansions';
    base: 10;
    terminating: RationalDecimalTrace & Readonly<{end: Extract<RationalDecimalTraceEnd, {kind: 'terminating'}>}>;
    recurring: RationalDecimalTrace & Readonly<{end: Extract<RationalDecimalTraceEnd, {kind: 'recurring'}>}>;
    conversion?: Readonly<{terminating: DecimalFractionConversion; recurring: DecimalFractionConversion}>;
}>;

export type DecimalDivisionWorkProblem = DecimalStandardDivisionProblem | RationalDecimalExpansionProblem;

export type DivisionPlaceValuePart = {
    digit: number;
    placeValue: 1 | 10 | 100 | 1000;
    value: number;
};

export type DivisionOperandDecomposition = {
    operand: number;
    parts: readonly DivisionPlaceValuePart[];
};

export type DivisionPartialQuotientStep = {
    /** Decimal quotient digit, 0–9; a zero-place step is representable. */
    quotientDigit: number;
    placeValue: 1 | 10 | 100 | 1000;
    partialQuotient: number;
    remainingBefore: number;
    partialProduct: number;
    remainingAfter: number;
};

/**
 * Exact base-ten partial-quotient division. The dividend has 1–4 digits and the
 * divisor has 1–2 digits, matching their recorded widths and decompositions.
 * Ordered steps subtract divisor * partialQuotient from the running amount;
 * their chunks sum to quotient, and the final remaining amount is remainder.
 * In all cases dividend = divisor * quotient + remainder, with 0 <= remainder
 * < divisor. A zero remainder is valid for exact division, and zero quotient
 * digits may be represented without changing this payload shape.
 */
export type MultiDigitDivisionProblem = {
    task: 'multi-digit-division';
    dividend: number;
    divisor: number;
    quotient: number;
    remainder: number;
    dividendDigits: 1 | 2 | 3 | 4;
    divisorDigits: 1 | 2;
    dividendDecomposition: DivisionOperandDecomposition;
    divisorDecomposition: DivisionOperandDecomposition;
    partialQuotients: readonly DivisionPartialQuotientStep[];
};

export type PositiveFactorPair = {
    lowerFactor: number;
    upperFactor: number;
};

export type PositiveFactorEvidence = {
    number: number;
    /** Complete ascending list of the number's positive factors. */
    factors: readonly number[];
    factorCount: number;
    /** Unique factor pairs, ordered from the smallest lower factor upward. */
    factorPairs: readonly PositiveFactorPair[];
};

export type FactorPairsProblem = PositiveFactorEvidence & {
    kind: 'factor-pairs';
};

export type OneDigitMultipleTestProblem = {
    kind: 'one-digit-multiple-test';
    candidate: number;
    divisor: number;
    quotient: number;
    remainder: 0;
    isMultiple: true;
};

export type PrimeClassificationProblem = PositiveFactorEvidence & {
    kind: 'prime-classification';
    classification: 'prime';
};

export type CompositeClassificationProblem = PositiveFactorEvidence & {
    kind: 'composite-classification';
    classification: 'composite';
};

export type FactorClassificationProblem =
    | PrimeClassificationProblem
    | CompositeClassificationProblem;

export type FactorPairsOrMultipleTestProblem = FactorPairsProblem | OneDigitMultipleTestProblem;

export type FactorMultipleRelationsProblem =
    | FactorPairsProblem
    | OneDigitMultipleTestProblem
    | FactorClassificationProblem;

/** A full common-factor extraction, with positive original addends at most 100. */
export type FullCommonFactorDistributionProblem = {
    kind: 'full-common-factor-distribution';
    addends: readonly [number, number];
    sum: number;
    /** Complete ascending positive common divisors; the last is gcd > 1. */
    commonDivisors: readonly number[];
    gcd: number;
    residualAddends: readonly [number, number];
    residualSum: number;
    /** Complete common-divisor list proves the residual addends are coprime. */
    residualCommonDivisors: readonly [1];
    /** gcd times each residual, in original addend order. */
    distributedProducts: readonly [number, number];
};

export type CommonDivisorWitness = {
    kind: 'defined';
    value: number;
    commonDivisors: readonly number[];
    /** inputs = value times these nonnegative, coprime cofactors. */
    cofactors: readonly [number, number];
    cofactorCommonDivisors: readonly [1];
} | {kind: 'undefined-zero-pair'};

export type CommonMultipleWitness = {
    kind: 'positive';
    value: number;
    /** The opposite GCD cofactors: inputs[i] times commonMultipliers[i] = value. */
    commonMultipliers: readonly [number, number];
    commonProducts: readonly [number, number];
} | {
    kind: 'zero-extension';
    value: 0;
    /** Complete indices of zero inputs; the zero extension applies iff nonempty. */
    zeroInputIndices: readonly (0 | 1)[];
    /** Both inputs times zero, without division by an input or a claimed least positive value. */
    zeroProducts: readonly [0, 0];
};

/**
 * Both canonical relations for whole inputs 0..100. GCD(0,0) is undefined;
 * LCM is extended to zero when either input is zero. Positive LCM uses the
 * supplied coprime GCD cofactors u,v: L = gcd*u*v = first*v = second*u.
 * No field selects a learner task; either pair view accepts every witness branch.
 */
export type CommonFactorMultipleProblem = {
    kind: 'common-factor-multiple-relations';
    inputs: readonly [number, number];
    gcd: CommonDivisorWitness;
    lcm: CommonMultipleWitness;
};

export type ArithmeticWordProblemTwoStep = {
    kind: 'two-step';
    num1: number;
    num2: number;
    num3: number;
    operations: readonly [ArithmeticOperation, ArithmeticOperation];
    intermediate: number;
    answer: number;
};

export type RemainderInterpretation = 'use-quotient' | 'round-up' | 'use-remainder';

export type ArithmeticWordProblemInterpretedRemainder = {
    kind: 'interpreted-remainder';
    dividend: number;
    divisor: number;
    quotient: number;
    remainder: number;
};

export type ArithmeticWordProblemLetterEquation = {
    kind: 'letter-equation';
    operands: readonly [number, number, number];
    operations: readonly [ArithmeticOperation, ArithmeticOperation];
    intermediate: number;
    answer: number;
};

export type ArithmeticWordProblemRounding = {
    kind: 'rounding';
    /** Inclusive positive-integer domain for all exact, proposed and rounded quantities. */
    numberDomain: {min: number; max: number};
    operands: readonly [number, number, number];
    operations: readonly [ArithmeticOperation, ArithmeticOperation];
    intermediate: number;
    answer: number;
    roundingPlace: 10 | 100 | 1000 | 10000 | 100000;
    roundedAnswer: number;
    /** Canonical mathematical proposal; the consumer evaluates its rounded equality. */
    proposal: {proposedAnswer: number; roundedProposedAnswer: number};
};

/** Shared contract for multi-step word problems. */
export type ArithmeticWordProblemMultistep =
    | ArithmeticWordProblemTwoStep
    | ArithmeticWordProblemInterpretedRemainder
    | ArithmeticWordProblemLetterEquation
    | ArithmeticWordProblemRounding;

/** Shared payload accepted by the reusable one-step and multi-step word-problem view. */
export type ArithmeticWordProblemWithin100 = ArithmeticPairProblem | ArithmeticWordProblemTwoStep;
export type ArithmeticWordProblem = ArithmeticPairProblem | ArithmeticWordProblemMultistep;

export type ArithmeticDecomposeProblem = {
    targetNumber: number;
    pair1: [number, number];
    pair2: [number, number];
};

export type EquationJudgmentProblem = {
    num1: number;
    num2: number;
    operation: 'addition' | 'subtraction';
    answer: number;
    /** Right-hand value asserted by the canonical equality; truth follows from the exact relation. */
    claimedAnswer: number;
};

export type ArithmeticEstimationProblem = {
    /** Inclusive integer domain for the exact relation and its rounded evidence. */
    numberDomain: {min: number; max: number};
    num1: number;
    num2: number;
    operation: ArithmeticOperation;
    roundedNum1: number;
    roundedNum2: number;
    roundingPlace: 10;
    exactAnswer: number;
    estimatedAnswer: number;
    /** Canonical mathematical proposal; its plausibility is evaluated by the consumer. */
    proposal: {proposedAnswer: number; roundedProposedAnswer: number};
};

export type ArithmeticPatternOperation = 'addition' | 'multiplication';

export type ArithmeticOperationTablePatternProblem = {
    kind: 'operation-table';
    operation: ArithmeticPatternOperation;
    operands: readonly number[];
    values: readonly (readonly number[])[];
    /** Canonical binary row relation; the complete table supplies its mathematical context. */
    rowRelation: {
        fixedOperand: number;
        inputs: readonly number[];
        outputs: readonly number[];
        difference: number;
    };
};

export type ArithmeticPatternRecurrence =
    | {
        kind: 'add-constant';
        start: number;
        operand: number;
    }
    | {
        kind: 'multiply-constant';
        start: number;
        operand: number;
    }
    | {
        kind: 'position-multiple';
        factor: number;
    };

export type ArithmeticPatternEmergentFeature =
    | {kind: 'alternating-parity'}
    | {kind: 'even-after-start'}
    | {kind: 'operand-order-invariance'}
    | {kind: 'two-step-recurrence'; combinedOperand: number}
    | {kind: 'constant-difference'; difference: number};

export type ArithmeticPatternLawWitness =
    | {
        law: 'commutative';
        operands: readonly [number, number];
        result: number;
    }
    | {
        law: 'associative';
        operands: readonly [number, number, number];
        result: number;
    }
    | {
        law: 'distributive';
        multiplier: number;
        addends: readonly [number, number];
        result: number;
    };

export type ArithmeticRecurrencePatternProblem = {
    kind: 'recurrence';
    /** Zero-based endpoint of the assessed transition, absent for a law explanation alone. */
    selectedTermIndex?: 2 | 3 | 4;
    recurrence: ArithmeticPatternRecurrence;
    terms: readonly number[];
    emergentFeature: ArithmeticPatternEmergentFeature;
    lawWitness?: ArithmeticPatternLawWitness;
};

export type ArithmeticPatternProblem =
    | ArithmeticOperationTablePatternProblem
    | ArithmeticRecurrencePatternProblem;

/** Terms include the start at index zero and advance by the stated increment. */
export type ArithmeticPairedPatternSequence = {
    start: number;
    rule: {kind: 'add-constant'; increment: number};
    terms: readonly number[];
};

/** When present, the second term at every position follows this exact relation to the first. */
export type ArithmeticPairedPatternCorrespondence =
    | {kind: 'multiplicative'; factor: number}
    | {kind: 'additive'; difference: number};

/** Complete, aligned numerical sequences; correspondence is present when that relation is claimed. */
export type ArithmeticPairedPatternProblem = {
    kind: 'paired-additive-patterns';
    first: ArithmeticPairedPatternSequence;
    second: ArithmeticPairedPatternSequence;
    correspondence?: ArithmeticPairedPatternCorrespondence;
};

/**
 * Ordered pairs derived from two aligned additive patterns. Both sequences and
 * points have equal length; points[i] is {x: first.terms[i], y: second.terms[i]}.
 * The first component is horizontal and the second is vertical. All values are
 * nonnegative safe integers, and at least one point lies on an axis.
 */
export type CoordinatePatternPairsProblem = {
    kind: 'coordinate-pattern-pairs';
    first: ArithmeticPairedPatternSequence;
    second: ArithmeticPairedPatternSequence;
    points: readonly {x: number; y: number}[];
};

/**
 * One mathematical two-axis frame. Both axes start at the same (0, 0) origin;
 * their positive unit vectors (1, 0) and (0, 1) have dot product zero. Each
 * axis has its own uniform positive tick step, and `tickValues` lists exactly
 * 0, step, 2 × step, ... through its final tick (4–8 intervals). The x-axis
 * names the x-coordinate and the y-axis names the y-coordinate.
 *
 * `travel` gives separate nonnegative safe-integer distances from the origin
 * in the positive x/right and y/up directions, each equal to a displayed tick
 * value. A view may project these as ordered-pair notation and ask for their
 * interpretation; the payload neither forms that notation nor selects a
 * learner action, point-plotting task, prompt, or blank.
 */
export type CoordinateSystemProblem = Readonly<{
    kind: 'coordinate-system-foundations';
    origin: Readonly<{x: 0; y: 0}>;
    rightAngleDegrees: 90;
    axes: Readonly<{
        horizontal: Readonly<{
            axisName: 'x';
            coordinateName: 'x';
            positiveUnitVector: Readonly<{x: 1; y: 0}>;
            tickStep: 1 | 2;
            tickValues: readonly number[];
        }>;
        vertical: Readonly<{
            axisName: 'y';
            coordinateName: 'y';
            positiveUnitVector: Readonly<{x: 0; y: 1}>;
            tickStep: 1 | 2;
            tickValues: readonly number[];
        }>;
    }>;
    travel: Readonly<{
        xUnits: number;
        yUnits: number;
    }>;
}>;

export type ContextualCoordinateValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ContextualCoordinateLocationId = 'pond' | 'garden' | 'playground';
export type ContextualCoordinateLocation<Id extends ContextualCoordinateLocationId> = Readonly<{
    id: Id;
    xValue: ContextualCoordinateValue;
    yValue: ContextualCoordinateValue;
}>;

/**
 * Three distinct park locations measured from the named gate. `xValue` is the
 * number of blocks east of the gate and `yValue` the number of blocks north;
 * each is a positive safe integer at most 8, so every location is in the
 * nonnegative first quadrant. No two locations have the same (xValue, yValue).
 * `referenceLocationId` designates one existing landmark in the situation;
 * it does not prescribe a learner action. Both quantities share the gate as
 * their zero reference and use the same block unit. Views supply the prose,
 * Cartesian axes, plotted markers, ordered-pair notation, and task wording.
 */
export type ContextualCoordinateProblem = Readonly<{
    kind: 'contextual-coordinate-locations';
    situation: Readonly<{
        kind: 'park-map';
        originLandmark: 'park-gate';
        horizontalQuantity: Readonly<{
            kind: 'eastward-distance';
            positiveDirection: 'east';
            unitId: 'block';
        }>;
        verticalQuantity: Readonly<{
            kind: 'northward-distance';
            positiveDirection: 'north';
            unitId: 'block';
        }>;
    }>;
    locations: readonly [
        ContextualCoordinateLocation<'pond'>,
        ContextualCoordinateLocation<'garden'>,
        ContextualCoordinateLocation<'playground'>
    ];
    referenceLocationId: ContextualCoordinateLocationId;
}>;

export type LegacyIntegerRoundingProblem = {
    number: number;
    roundingPlace: 10 | 100;
    lowerMultiple: number;
    midpoint: number;
    upperMultiple: number;
    roundedValue: number;
    direction: 'down' | 'up';
    distanceLower: number;
    distanceUpper: number;
    isMidpointTie: boolean;
};

export type MultiDigitIntegerRoundingProblem = {
    task: 'multi-digit-integer-rounding';
    number: number;
    roundingPlace: 10 | 100 | 1000 | 10000 | 100000;
    lowerMultiple: number;
    midpoint: number;
    upperMultiple: number;
    roundedValue: number;
    direction: 'down' | 'up';
    distanceLower: number;
    distanceUpper: number;
    isMidpointTie: boolean;
};

export type IntegerRoundingProblem =
    | LegacyIntegerRoundingProblem
    | MultiDigitIntegerRoundingProblem;

/** The quantity, tolerance and offered rounding quanta share the same exact fixed-point scale. */
export type ContextualRoundingProblem = Readonly<{
    kind: 'contextual-rounding';
    quantity: number;
    tolerance: number;
    unitsPerWhole: 1 | 10 | 100 | 1000;
    places: readonly [number, number];
}>;

export type ContextualEstimateOption = Readonly<{
    place: 10 | 100;
    roundedOperands: readonly [number, number];
    errors: readonly [number, number];
    adequate: boolean;
}>;

/** Round both operands to a common place before evaluating an integer result against the threshold. */
export type ContextualRoundingEstimateProblem = Readonly<{
    kind: 'contextual-rounding-estimate';
    operation: ArithmeticOperation;
    operands: readonly [number, number];
    tolerance: number;
    places: readonly [10, 100];
    threshold: number;
    evidence: Readonly<{
        options: readonly ContextualEstimateOption[];
        coarsest: Readonly<{place: 10 | 100; estimate: number; meetsThreshold: boolean}>;
    }>;
}>;

/** One requested decimal rounding place and its exact unit in ten-thousandths. */
export type DecimalRoundingPlace =
    | {name: 'hundreds'; quantumInTenThousandths: 1000000}
    | {name: 'tens'; quantumInTenThousandths: 100000}
    | {name: 'ones'; quantumInTenThousandths: 10000}
    | {name: 'tenths'; quantumInTenThousandths: 1000}
    | {name: 'hundredths'; quantumInTenThousandths: 100}
    | {name: 'thousandths'; quantumInTenThousandths: 10};

/**
 * Exact decimal rounding evidence: all numeric fields are safe integers measured
 * in ten-thousandths. The input is nonnegative with input % 10000 !== 0.
 * With q = roundingPlace.quantumInTenThousandths, lower and upper are adjacent
 * multiples (upper = lower + q) and lower < input < upper. Midpoint = lower + q/2;
 * positive distances are input - lower and upper - input, summing to q.
 * The rounded value is the nearer candidate; equal distances tie upward.
 */
export type DecimalRoundingProblem = {
    kind: 'decimal-place-rounding';
    inputInTenThousandths: number;
    roundingPlace: DecimalRoundingPlace;
    lowerCandidateInTenThousandths: number;
    upperCandidateInTenThousandths: number;
    midpointInTenThousandths: number;
    roundedInTenThousandths: number;
    direction: 'down' | 'up';
    isMidpointTie: boolean;
    distanceToLowerInTenThousandths: number;
    distanceToUpperInTenThousandths: number;
};

export type EqualGroupsOperation =
    | 'addition'
    | 'multiplication'
    | 'partitive-division'
    | 'quotative-division';

export type EqualGroupsProblem = {
    operation: EqualGroupsOperation;
    groupCount: number;
    groupSize: number;
    total: number;
    answer: number;
};

export type NumberArrayProblem = EqualGroupsProblem & {
    rows: number;
    columns: number;
    addends: number[];
};

export type EqualGroupsCollectionProblem = EqualGroupsProblem;

export type PlaceValueTeenProblem = {
    ones: number;
    target: number;
};

export type PlaceValueTensBundlesProblem = {
    tens: number;
    ones: 0;
    target: number;
    hundreds?: never;
};

export type PlaceValueHundredsBundlesProblem = {
    hundreds: number;
    tens: 0 | 10;
    ones: 0;
    target: number;
};

export type PlaceValueBundlesProblem = PlaceValueTensBundlesProblem | PlaceValueHundredsBundlesProblem;

export type PlaceValueMakeTenProblem = {
    givenNumber: number;
    missingNumber: number;
    target: 10;
};

export type WholeNumberPlaceName =
    | 'ones'
    | 'tens'
    | 'hundreds'
    | 'thousands'
    | 'ten-thousands'
    | 'hundred-thousands'
    | 'millions';

export type WholeNumberPlaceValue = {
    name: WholeNumberPlaceName;
    exponent: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    digit: number;
    value: number;
};

export type LegacyPlaceValueExpandedProblem = {
    number: number;
    terms: number[];
};

export type MultiDigitPlaceValueExpandedProblem = {
    task: 'multi-digit-expanded-form';
    number: number;
    terms: number[];
    placeValues: WholeNumberPlaceValue[];
};

export type PlaceValueExpandedProblem =
    | LegacyPlaceValueExpandedProblem
    | MultiDigitPlaceValueExpandedProblem;

export type WholeNumberRepresentation = {
    number: number;
    placeValues: readonly WholeNumberPlaceValue[];
    sumOperands: readonly [number, number];
};

export type WholeNumberRepresentationsProblem = {
    /** A varied whole number followed by the regrouping example at one million. */
    representations: readonly [WholeNumberRepresentation, WholeNumberRepresentation];
};

export type WholeNumberInterval = {
    /** Three to seven equally spaced, increasing ticks. The first two supply the scale. */
    ticks: readonly [number, number, number, ...number[]];
    pointIndex: number;
};

export type WholeNumberIntervalProblem = {
    kind: 'whole-number-interval';
    /** A varied location followed by a location at the one-million endpoint. */
    intervals: readonly [WholeNumberInterval, WholeNumberInterval];
};

export type PlaceValueDigits = {hundreds: number; tens: number; ones: number};

export type PlaceValueArithmeticOperandProfile =
    | 'general'
    | 'two-digit-single-digit'
    | 'two-digit-multiple-of-ten'
    | 'multiples-of-ten';

export type PlaceValueRegroupingEvidence = {
    kind: 'none' | 'compose-ten' | 'decompose-ten';
    onesBefore: number;
    onesAfter: number;
    tensExchanged: 0 | 1;
};

export type PlaceValueArithmeticStep = {
    kind: 'combine-ones' | 'compose-ten' | 'decompose-ten' | 'combine-tens' | 'subtract-ones' | 'subtract-tens' | 'result';
    place: 'ones' | 'tens' | 'hundreds' | 'result';
};

export type PlaceValueArithmeticProblem = {
    num1: number;
    num2: number;
    answer: number;
    operation: 'addition' | 'subtraction';
    operandProfile: PlaceValueArithmeticOperandProfile;
    operands: [PlaceValueDigits, PlaceValueDigits];
    result: PlaceValueDigits;
    regrouping: PlaceValueRegroupingEvidence;
    strategySteps: readonly [PlaceValueArithmeticStep, PlaceValueArithmeticStep, PlaceValueArithmeticStep];
};

export type PlaceValueName =
    | 'ones'
    | 'tens'
    | 'hundreds'
    | 'thousands'
    | 'ten-thousands'
    | 'hundred-thousands';

export type PlaceValueScalingPlace = {
    name: PlaceValueName;
    exponent: 0 | 1 | 2 | 3 | 4 | 5;
    /** Zero-based index in the left-to-right `digits` array. */
    digitIndex: number;
    value: number;
};

export type PlaceValueScalingProblem = {
    task: 'adjacent-place-scaling';
    number: number;
    /** Six base-ten digits ordered from hundred-thousands through ones. */
    digits: readonly [number, number, number, number, number, number];
    repeatedDigit: number;
    leftPlace: PlaceValueScalingPlace;
    rightPlace: PlaceValueScalingPlace;
    scaleFactor: 10;
};

export type DecimalScalingPlaceName =
    | 'hundreds'
    | 'tens'
    | 'ones'
    | 'tenths'
    | 'hundredths'
    | 'thousandths';

export type DecimalScalingExponent = -3 | -2 | -1 | 0 | 1 | 2;

export type DecimalScalingPlace = {
    name: DecimalScalingPlaceName;
    exponent: DecimalScalingExponent;
    /** Zero-based position in the left-to-right base-ten chart. */
    digitIndex: 0 | 1 | 2 | 3 | 4 | 5;
    /** Exact place unit and selected digit contribution, both in thousandths. */
    unitInThousandths: number;
    digitValueInThousandths: number;
};

/**
 * Exact adjacent-place evidence across whole and fractional base-ten places.
 * Digits run from hundreds to thousandths. The places contain the same nonzero
 * digit, are adjacent, and satisfy higherValue = 10 * lowerValue and
 * lowerValue = higherValue / 10. Fractional digits are zero in whole cases.
 */
export type DecimalAdjacentPlaceScalingProblem = {
    kind: 'decimal-adjacent-place-scaling';
    digits: readonly [number, number, number, number, number, number];
    numberInThousandths: number;
    repeatedDigit: number;
    higherPlace: DecimalScalingPlace;
    lowerPlace: DecimalScalingPlace;
    scale: {factor: 10; reciprocalNumerator: 1; reciprocalDenominator: 10};
};

/** The empty product 10^0 = 1 has no repeated factors. */
export type PowerTenPower =
    | Readonly<{base: 10; exponent: 0; value: 1; repeatedFactors: readonly []}>
    | Readonly<{base: 10; exponent: 1; value: 10; repeatedFactors: readonly [10]}>
    | Readonly<{base: 10; exponent: 2; value: 100; repeatedFactors: readonly [10, 10]}>;

/** A source digit's exact whole-number contribution before and after scaling. */
export type WholePowerTenPlaceShift = Readonly<{
    digitIndex: number;
    digit: number;
    originalPlaceExponent: number;
    productPlaceExponent: number;
    originalContribution: number;
    productContribution: number;
}>;

export type WholePowerTenZeroPattern =
    | Readonly<{
        kind: 'positive';
        originalTrailingZeros: number;
        introducedTrailingZeros: number;
        productTrailingZeros: number;
    }>
    | Readonly<{
        kind: 'zero';
        originalTrailingZeros: null;
        introducedTrailingZeros: 0;
        productTrailingZeros: null;
    }>;

export type WholePowerTenScaleStep = Readonly<{
    original: number;
    power: PowerTenPower;
    product: number;
    /** One entry for each source numeral digit, including an existing zero. */
    placeShifts: readonly WholePowerTenPlaceShift[];
    zeroPattern: WholePowerTenZeroPattern;
}>;

/**
 * The primary series fixes one positive original across exponents 0, 1, and 2.
 * The two additional witnesses distinguish pre-existing trailing zeros from
 * the special result 0, for which a trailing-zero count is undefined.
 */
export type WholeNumberPowerTenScalingProblem = Readonly<{
    kind: 'whole-number-power-ten-scaling';
    primarySeries: readonly [
        WholePowerTenScaleStep,
        WholePowerTenScaleStep,
        WholePowerTenScaleStep
    ];
    existingZeroWitness: WholePowerTenScaleStep;
    zeroWitness: WholePowerTenScaleStep;
}>;

/** Exact nonnegative decimal: value = unscaled / 10^scale. */
export type PowerTenDecimalValue = Readonly<{
    unscaled: number;
    scale: number;
    numeral: string;
}>;

/** A nonzero source digit's exact place-value change. */
export type DecimalPowerTenPlaceShift = Readonly<{
    digitIndex: number;
    digit: number;
    originalPlaceExponent: number;
    resultPlaceExponent: number;
    originalContribution: PowerTenDecimalValue;
    resultContribution: PowerTenDecimalValue;
}>;

export type DecimalPowerTenScaleStep = Readonly<{
    power: PowerTenPower;
    before: PowerTenDecimalValue;
    after: PowerTenDecimalValue;
    placeShifts: readonly DecimalPowerTenPlaceShift[];
    /** True when a nonzero digit moves across the ones/tenths boundary. */
    crossesUnitsPlace: boolean;
}>;

/**
 * One selected operation and one exact starting decimal across 10^0, 10^1,
 * and 10^2. At least the 10^2 row crosses the units place.
 */
export type DecimalPowerTenScalingProblem = Readonly<{
    kind: 'decimal-power-ten-scaling';
    operation: 'multiplication' | 'division';
    series: readonly [
        DecimalPowerTenScaleStep,
        DecimalPowerTenScaleStep,
        DecimalPowerTenScaleStep
    ];
}>;

/** Formalize the value or the positive-length repeated-ten product as 10^n. */
export type PowerTenNotationProblem = Readonly<{
    kind: 'power-ten-notation';
    power: PowerTenPower;
}>;

/**
 * An exact nonnegative base-ten value through thousandths. The chosen precision
 * is the last necessary fractional place: its final digit is nonzero. The
 * three digits always include zero placeholders, so 5.008 has wholePart 5,
 * digits [0, 0, 8], numerator 8, denominator 1000, and valueInThousandths
 * 5008. The numeral is the canonical written form of the same value.
 */
export type DecimalWritingProblem = Readonly<{
    kind: 'decimal-writing';
    base: 10;
    wholePart: number;
    valueInThousandths: number;
    canonicalNumeral: string;
    fractionalPart:
        | Readonly<{
            precision: 'tenths';
            digits: readonly [number, 0, 0];
            numerator: number;
            denominator: 10;
        }>
        | Readonly<{
            precision: 'hundredths';
            digits: readonly [number, number, 0];
            numerator: number;
            denominator: 100;
        }>
        | Readonly<{
            precision: 'thousandths';
            digits: readonly [number, number, number];
            numerator: number;
            denominator: 1000;
        }>;
}>;

/** Exact reference value and three distinct comparison values, in absolute thousandths. */
export type DecimalReadingRelationProblem = Readonly<{
    kind: 'decimal-reading-relation';
    source: DecimalWritingProblem;
    comparisonValues: readonly [number, number, number];
}>;

export type DecimalExpandedPlace = Readonly<{
    name: WholeNumberPlaceName | 'tenths' | 'hundredths' | 'thousandths';
    /** Base-ten place exponent; the fractional places are -1, -2, and -3. */
    exponent: number;
    digit: number;
    /** Exact place unit, e.g. 100/1, 1/10, or 1/1000. */
    unitNumerator: number;
    unitDenominator: 1 | 10 | 100 | 1000;
    /** Exactly digit * unitNumerator / unitDenominator * 1000. */
    contributionInThousandths: number;
}>;

/**
 * Exact decimal decomposition through thousandths. `places` is ordered from
 * the highest whole place through thousandths without gaps, retaining zero
 * placeholders. `sumTerms` contains precisely the nonzero places in the same
 * order (at least two), and their exact contributions sum to the value. The
 * numeral, whole part, padded fractional digits, and precision all agree with
 * `valueInThousandths`.
 */
export type DecimalPlaceValueExpandedProblem = Readonly<{
    kind: 'decimal-place-value-expanded';
    base: 10;
    wholePart: number;
    fractionalDigits: readonly [number, number, number];
    fractionalPrecision: 1 | 2 | 3;
    valueInThousandths: number;
    canonicalNumeral: string;
    places: readonly DecimalExpandedPlace[];
    sumTerms: readonly DecimalExpandedPlace[];
}>;

export type DecimalPlaceComparisonPlace =
    | 'hundreds' | 'tens' | 'ones'
    | 'tenths' | 'hundredths' | 'thousandths';

/**
 * Exact value is `valueInThousandths / 1000`. The three whole and three
 * fractional digits are aligned with the same places on both operands;
 * `displayPrecision` independently controls the numeral's trailing zeros.
 */
export type DecimalPlaceComparisonOperand = Readonly<{
    wholePart: number;
    wholeDigits: readonly [number, number, number];
    fractionalDigits: readonly [number, number, number];
    displayPrecision: 1 | 2 | 3;
    displayNumeral: string;
    valueInThousandths: number;
}>;

type DecimalPlaceComparisonBase = Readonly<{
    kind: 'decimal-place-comparison';
    base: 10;
    left: DecimalPlaceComparisonOperand;
    right: DecimalPlaceComparisonOperand;
}>;

/**
 * The relation compares the exact thousandths values. An inequality witness
 * names the first unequal place after every listed higher place agrees;
 * equality witnesses agreement at all six aligned places. Thus `2.3` and
 * `2.300` can be equal despite different displayed precision.
 */
export type DecimalPlaceComparisonProblem = DecimalPlaceComparisonBase & (
    | Readonly<{
        relation: 'greater' | 'less';
        witness: Readonly<{
            kind: 'first-difference';
            decidingPlace: DecimalPlaceComparisonPlace;
            higherEqualPlaces: readonly DecimalPlaceComparisonPlace[];
            leftDigit: number;
            rightDigit: number;
        }>;
    }>
    | Readonly<{
        relation: 'equal';
        witness: Readonly<{
            kind: 'all-places-equal';
            equalPlaces: readonly DecimalPlaceComparisonPlace[];
        }>;
    }>
);

export type DecimalAddSubtractPlace = 'hundredths' | 'tenths' | 'ones';

/**
 * An exact nonnegative decimal below 10. The aligned digits are always
 * [ones, tenths, hundredths], including zero placeholders; the numeral is the
 * canonical, unpadded writing of valueInHundredths / 100.
 */
export type DecimalAddSubtractNumber = Readonly<{
    valueInHundredths: number;
    canonicalNumeral: string;
    alignedDigits: readonly [number, number, number];
}>;

/** Ordered from hundredths through ones, even when a place has digit zero. */
export type DecimalAddSubtractColumnStep = Readonly<{
    place: DecimalAddSubtractPlace;
    firstDigit: number;
    secondDigit: number;
    regroupIn: 0 | 1;
    regroupOut: 0 | 1;
    workingUnits: number;
    resultDigit: number;
}>;

/** Counts of drawable whole squares, tenth rods, and hundredth cells. */
export type DecimalAddSubtractUnitCounts = Readonly<{
    ones: number;
    tenths: number;
    hundredths: number;
}>;

export type DecimalAddSubtractModelStep =
    | Readonly<{
        kind: 'join-second' | 'remove-second';
        before: DecimalAddSubtractUnitCounts;
        after: DecimalAddSubtractUnitCounts;
    }>
    | Readonly<{
        kind: 'compose-ten' | 'decompose-one';
        /** The lower of the two adjacent places involved in the exchange. */
        lowerPlace: 'hundredths' | 'tenths';
        before: DecimalAddSubtractUnitCounts;
        after: DecimalAddSubtractUnitCounts;
    }>;

/**
 * Exact base-ten arithmetic through hundredths. All three values are integer
 * hundredths in [0, 999], with result = first +/- second. `columns` records
 * the written calculation in hundredths, tenths, ones order. In addition,
 * workingUnits = firstDigit + secondDigit + regroupIn, resultDigit is its
 * remainder mod 10, and regroupOut is the carry. In subtraction,
 * workingUnits = firstDigit - regroupIn + 10 * regroupOut, and resultDigit =
 * workingUnits - secondDigit; regroupOut borrows from the next higher place.
 * The final regroupOut is zero.
 *
 * `model.initial` is the first operand's unit counts. Addition joins the
 * second operand then composes tens from lower units, ending at the normalized
 * result counts. Subtraction decomposes higher units as needed, then removes
 * the second operand componentwise. Each exchange preserves the represented
 * hundredths and each step's `after` equals the next step's `before`. Thus a
 * zero-tenths cascade such as 1.02 - 0.38 records one whole becoming ten
 * tenths before one tenth becomes ten hundredths.
 */
export type DecimalAddSubtractProblem = Readonly<{
    kind: 'decimal-add-subtract';
    base: 10;
    scale: 100;
    operation: 'addition' | 'subtraction';
    first: DecimalAddSubtractNumber;
    second: DecimalAddSubtractNumber;
    result: DecimalAddSubtractNumber;
    columns: readonly [
        DecimalAddSubtractColumnStep,
        DecimalAddSubtractColumnStep,
        DecimalAddSubtractColumnStep
    ];
    model: Readonly<{
        initial: DecimalAddSubtractUnitCounts;
        steps: readonly DecimalAddSubtractModelStep[];
        final: DecimalAddSubtractUnitCounts;
    }>;
}>;

export type DecimalMultiplicationPlace = 'ones' | 'tenths' | 'hundredths';

/**
 * One nonzero place contribution along an operand's grid axis. Partitions are
 * ordered ones, tenths, hundredths, omit zero digits, and occupy consecutive
 * integer hundredth-unit intervals starting at zero.
 */
export type DecimalMultiplicationPartition = Readonly<{
    place: DecimalMultiplicationPlace;
    digit: number;
    valueInHundredths: number;
    startInHundredths: number;
}>;

/** Exact nonnegative operand below 10, with [ones, tenths, hundredths] digits. */
export type DecimalMultiplicationOperand = Readonly<{
    valueInHundredths: number;
    canonicalNumeral: string;
    alignedDigits: readonly [number, number, number];
    partitions: readonly DecimalMultiplicationPartition[];
}>;

/** A disjoint rectangle for one Cartesian pair of operand place partitions. */
export type DecimalMultiplicationRegion = Readonly<{
    firstPartitionIndex: number;
    secondPartitionIndex: number;
    columnStart: number;
    rowStart: number;
    columns: number;
    rows: number;
    cellCount: number;
    productInTenThousandths: number;
}>;

/**
 * Exact area model for decimal multiplication. The first operand partitions
 * the horizontal axis and the second partitions the vertical axis. Grid
 * width and height equal their respective integer-hundredths values. Each
 * cell has area 1/10000, so cellCount = width * height = product in exact
 * integer ten-thousandths. Every Cartesian pair of nonzero partitions has
 * one region, in first-then-second partition order, whose offsets and side
 * lengths match those partitions; the regions tile the grid without overlap
 * or gaps. Each region's cellCount = columns * rows = its exact partial
 * product, and the partial products sum to the whole product. Zero operands
 * have no partitions on their axis and an empty grid/region set. Canonical
 * generation bounds the countable grid to at most 1440 cells.
 */
export type DecimalMultiplicationProblem = Readonly<{
    kind: 'decimal-multiplication-model';
    base: 10;
    operandScale: 100;
    productScale: 10000;
    first: DecimalMultiplicationOperand;
    second: DecimalMultiplicationOperand;
    product: Readonly<{
        valueInTenThousandths: number;
        canonicalNumeral: string;
    }>;
    areaGrid: Readonly<{
        widthInHundredths: number;
        heightInHundredths: number;
        cellAreaInTenThousandths: 1;
        cellCount: number;
        regions: readonly DecimalMultiplicationRegion[];
    }>;
}>;

/** A decimal operand represented exactly as an integer count of hundredths. */
export type DecimalDivisionOperand = Readonly<{
    valueInHundredths: number;
    canonicalNumeral: string;
    /** Ones, tenths, hundredths, including positional zero placeholders. */
    alignedDigits: readonly [number, number, number];
}>;

/** One divisor-sized grouping bar, measured in hundredth-unit cells. */
export type DecimalDivisionGroupingBar = Readonly<{
    kind: 'full' | 'partial';
    /** Zero-based position in the ordered full-then-partial bar sequence. */
    index: number;
    capacityCells: number;
    filledCells: number;
    quotientContributionInTenThousandths: number;
}>;

export type DecimalDivisionPlace =
    | 'ones'
    | 'tenths'
    | 'hundredths'
    | 'thousandths'
    | 'ten-thousandths';

/** One exact step of dividing integer hundredth-unit counts. */
export type DecimalDivisionStep = Readonly<{
    place: DecimalDivisionPlace;
    partialDividend: number;
    quotientDigit: number;
    subtrahend: number;
    remainder: number;
}>;

/**
 * Exact decimal division with a concrete grouping and a written unit-count
 * trace. Dividend and nonzero divisor are integer hundredths with three
 * aligned digits; the quotient is an exact integer ten-thousandths, so
 * dividendInHundredths * 10000 is divisible by divisorInHundredths. The
 * canonical quotient numeral uses its minimum required precision (0–4).
 *
 * Grouping bars each have divisorInHundredths cells of value 0.01. The first
 * floor(dividend / divisor) bars are full, followed by at most one partial
 * bar with the remainder's cells. Filled cells sum to the dividend's
 * hundredth count; each bar's exact quotient contribution is
 * filledCells * 10000 / capacityCells, and contributions sum to the quotient.
 * Canonical samples use at most 16 cells per bar, four full bars and 80 drawn
 * cells so the model remains countable.
 *
 * The division trace starts at the ones place with the dividend's hundredth
 * count. Later partial dividends are ten times the preceding remainder. Each
 * step subtracts divisorInHundredths * quotientDigit, records a nonnegative
 * remainder below the divisor, and includes zero quotient digits, if needed.
 * Steps follow place order through ten-thousandths and stop at zero remainder;
 * their digits reconstruct the quotient exactly. The inverse witnesses
 * dividend = divisor * quotient in millionths without decimal rounding.
 */
export type DecimalDivisionProblem = Readonly<{
    kind: 'decimal-division-model';
    base: 10;
    operandScale: 100;
    quotientScale: 10000;
    dividend: DecimalDivisionOperand;
    divisor: DecimalDivisionOperand;
    quotient: Readonly<{
        valueInTenThousandths: number;
        canonicalNumeral: string;
        precision: 0 | 1 | 2 | 3 | 4;
        /** Ones through ten-thousandths, including zero placeholders. */
        alignedDigits: readonly [number, number, number, number, number];
    }>;
    grouping: Readonly<{
        unitValueInHundredths: 1;
        cellsPerGroup: number;
        fullGroupCount: number;
        remainderCells: number;
        bars: readonly DecimalDivisionGroupingBar[];
    }>;
    divisionTrace: Readonly<{
        dividendUnitCount: number;
        divisorUnitCount: number;
        steps: readonly DecimalDivisionStep[];
    }>;
    inverse: Readonly<{
        divisorTimesQuotientInMillionths: number;
        dividendInMillionths: number;
    }>;
}>;

/** Scalar sampling result shared by the internal positive-count primitives. */
export type CountingProblem = {
    numObjects: number;
    simpleAnswer: number;
    parity?: 'even' | 'odd';
};

/** A collection together with its complete bijective count from one to its cardinality. */
export type CountingEnumerationProblem = Readonly<{
    kind: 'counting-enumeration';
    numObjects: number;
    simpleAnswer: number;
    /** Dense counting-number witness, exactly [1, ..., numObjects]. */
    countingNumbers: readonly number[];
    /** When constrained, parity describes the collection's cardinality. */
    parity?: 'even' | 'odd';
}>;

/** Cardinality of a nonempty collection, without an enumeration witness. */
export type CountingTotalProblem = Readonly<{
    kind: 'counting-total';
    numObjects: number;
    simpleAnswer: number;
    parity?: 'even' | 'odd';
}>;

/** Canonical division of a collection into two equal groups and its remainder. */
export type ParityGroupingProblem = Readonly<{
    kind: 'parity-grouping';
    numObjects: number;
    groupSize: number;
    remainder: 0 | 1;
    parity: 'even' | 'odd';
}>;

/** Cardinalities of a nonempty subset and its containing collection. */
export type CountingSelectionProblem = {
    /** Subset cardinality, within the configured numeric bounds. */
    numObjects: number;
    /** Containing collection cardinality: numObjects <= availableCount <= upper bound. */
    availableCount: number;
    simpleAnswer: number;
    /** When constrained, the parity of the subset cardinality. */
    parity?: 'even' | 'odd';
};

export type CountingOffsetProblem<TStep extends 1 | 10 | 100> = {
    numObjects: number;
    incDecType: 'inc' | 'dec';
    incDecAnswer: number;
    simpleAnswer: number;
    stepSize: TStep;
    startPlaceValue: {hundreds?: number; tens: number; ones: number};
    resultPlaceValue: {hundreds?: number; tens: number; ones: number};
};

export type CountingOneOffsetProblem = CountingOffsetProblem<1> & {
    /** Same-direction relations at the lower and upper endpoints of the whole-number domain. */
    endpointNeighbors?: readonly [CountingNeighborRelation, CountingNeighborRelation];
};

export type CountingNeighborRelation = {
    start: number;
    neighbor: number;
};
export type CountingTenOffsetProblem = CountingOffsetProblem<10>;
export type CountingHundredOffsetProblem = CountingOffsetProblem<100>;
export type CountingSmallOffsetProblem = CountingOneOffsetProblem | CountingTenOffsetProblem;
export type CountingIncDecProblem = CountingSmallOffsetProblem | CountingHundredOffsetProblem;

export type CountingSequenceProblem = {
    sequence: number[];
    stepSize: 1 | 5 | 10 | 100;
};



export type CountingClassifyCountProblem = {
    categories: Record<string, number>;
    numObjects: number;
};

export type CountingClassifySortProblem = {
    categories: Record<string, number>;
    numObjects: number;
    relation: 'most' | 'least' | 'ascending' | 'descending';
    /** Equal-count categories share a group; groups have strictly increasing counts. */
    ascendingGroups: string[][];
    minimumCategories: string[];
    maximumCategories: string[];
};

export type FractionalUnitWhole = 'metre' | 'hour' | 'litre';

export type FractionalUnitPartsProblem = {
    kind: 'fractional-unit-parts';
    unit: FractionalUnitWhole;
    fraction: Readonly<{numerator: 1; denominator: 2 | 4}> | Readonly<{numerator: 3; denominator: 4}>;
};

export type MeasurementStandardProblem = {
    bandLength: number;
    problemLength: number;
    useDecimals?: boolean;
    tool?: 'ruler' | 'tape';
};

export type ApproximateMeasurementUnit = 'metre' | 'kilogram' | 'minute';

/** Given measurements and a nearby tens estimate with its rounding error bound. */
export type ApproximateMeasurementStoryProblem = {
    kind: 'approximate-measurement-story';
    unit: ApproximateMeasurementUnit;
    operation: 'addition' | 'subtraction';
    measured: readonly [number, number];
    rounded: readonly [number, number];
    estimate: number;
    roundingErrorBound: number;
    proposed: number;
};

export type MeasurementEstimateProblem = {
    referenceSize: 'small' | 'large';
    estimateVariant: 0 | 1 | 2;
    referenceVariant: 0 | 1 | 2 | 3;
};

type MeasurementSetupVariants<T> = Readonly<{
    kind: 'measurement-setup';
    valid: T;
    alternate: T;
}>;

export type ContextualMeasurementSourceProblem = import('./contextual-measurement-source-problems.ts').ContextualMeasurementSourceProblem;

/** Two preparations for the same measurement, with one usable setup and one specific defect. */
export type MeasurementSetupProblem =
    | MeasurementSetupVariants<Readonly<{startCentimetres: number}>> & Readonly<{
        instrument: 'ruler';
        lengthCentimetres: number;
        scaleLengthCentimetres: number;
    }>
    | MeasurementSetupVariants<Readonly<{slackCentimetres: number}>> & Readonly<{
        instrument: 'tape';
        lengthCentimetres: number;
        scaleLengthCentimetres: number;
    }>
    | MeasurementSetupVariants<readonly [number, number]> & Readonly<{
        instrument: 'digital-clock';
        /** Start and finish of the event, expressed in minutes since midnight. */
        eventMinutes: readonly [number, number];
    }>
    | MeasurementSetupVariants<Readonly<{emptyGrams: number; loadedGrams: number}>> & Readonly<{
        instrument: 'digital-scale';
        containerGrams: number;
        contentsGrams: number;
    }>
    | MeasurementSetupVariants<Readonly<{sightlineMarkLitres: number}>> & Readonly<{
        instrument: 'measuring-jug';
        capacityLitres: number;
        fillLitres: number;
    }>;

export type LaserDistanceObservationProblem = import('./laser-distance-observation.ts').LaserDistanceObservationProblem;

export type MeasurementToolSelectionProblem = {
    object: 'pencil' | 'book' | 'table' | 'door';
    correctTool: 'ruler' | 'tape';
};

export type MeasurementConversionPairId =
    | 'kilometer-meter'
    | 'meter-centimeter'
    | 'kilogram-gram'
    | 'pound-ounce'
    | 'liter-milliliter'
    | 'hour-minute'
    | 'minute-second';

export type MeasurementConversionUnitId =
    | 'kilometer'
    | 'meter'
    | 'centimeter'
    | 'kilogram'
    | 'gram'
    | 'pound'
    | 'ounce'
    | 'liter'
    | 'milliliter'
    | 'hour'
    | 'minute'
    | 'second';

export type MeasurementConversionPair = {
    id: MeasurementConversionPairId;
    quantityKind: 'length' | 'weight' | 'liquid-volume' | 'time';
    scalingKind: 'magnitude' | 'factor';
    largerUnit: MeasurementConversionUnitId;
    smallerUnit: MeasurementConversionUnitId;
    factor: 16 | 60 | 100 | 1000;
};

export type EuroDenominationPair = {
    id: 'euro-cent';
    quantityKind: 'currency';
    scalingKind: 'magnitude';
    largerUnit: 'euro';
    smallerUnit: 'cent';
    factor: 100;
};

/** A single equivalence can express either a measurement or a monetary value. */
export type UnitEquivalencePair = MeasurementConversionPair | EuroDenominationPair;

export type StandardUnitCategoryProblem = import('./standard-unit-categories.ts').StandardUnitCategoryProblem;

export type GenericUnitScaleRelationProblem = {
    largeUnitCount: number;
    smallUnitCount: number;
    unitsPerLarge: number;
};

/**
 * Equal-length partitions with positive integer largeUnitCount in 3..6 and
 * smallUnitCount equal to two or three times that count. The payload supplies
 * only the two counts, without a numerical units-per-large factor.
 */
export type GenericUnitCountRelationProblem = {
    kind: 'generic-unit-count-relation';
    largeUnitCount: number;
    smallUnitCount: number;
};

export type MeasurementUnitEquivalence = {
    largerValue: number;
    smallerValue: number;
};

/**
 * One exact equality for the pair's two units. Both counts are positive safe
 * integers in hundredths, and smallerHundredths = largerHundredths * pair.factor.
 */
export type MeasurementConversionExactEquality = {
    largerHundredths: number;
    smallerHundredths: number;
    mixedParts?: import('./measurement-conversion-mixed.ts').MixedMeasurementParts;
};

/**
 * Two symmetric conversion equalities, available for either task direction.
 * Integer examples have integral quantities on both sides of each equality.
 * Decimal examples have a fractional larger-unit quantity in each equality.
 */
export type MeasurementConversionNumericExamples = {
    numberKind: 'integer' | 'decimal';
    equalities: readonly [
        MeasurementConversionExactEquality,
        MeasurementConversionExactEquality
    ];
};

/** Five consecutive positive whole-number quantities and their exact unit equivalents. */
export type UnitEquivalenceSequenceProblem = {
    pair: MeasurementConversionPair;
    equivalents: readonly MeasurementUnitEquivalence[];
};

/** One positive integer equality, with largerValue in 2..9 and the pair's one-unit factor. */
export type UnitEquivalenceProblem = {
    kind: 'unit-equivalence';
    pair: UnitEquivalencePair;
    equivalent: MeasurementUnitEquivalence;
};

/** Exact symmetric unit equalities; the consuming view chooses direction and unknowns. */
export type MeasurementConversionValuesProblem = {
    pair: import('./numeric-conversion-pairs.ts').NumericConversionPair;
    numericExamples: MeasurementConversionNumericExamples;
};

export type MeasurementConversionProblem =
    | GenericUnitScaleRelationProblem
    | UnitEquivalenceProblem;

/**
 * A two-step measurement relation: convert the source quantity into the other
 * unit, then add another quantity already expressed in that target unit.
 * `conversion` obeys the pair factor; all counts are positive safe integers in
 * hundredths. The converted target count is the equality's smaller count when
 * sourceSide is 'larger', or its larger count when sourceSide is 'smaller'.
 * `totalTargetHundredths` equals that count plus `additionalTargetHundredths`.
 * Integer stories have every count divisible by 100. Decimal stories have a
 * fractional source or additional given quantity. The view chooses the prompt
 * and which result to withhold.
 */
export type MeasurementConversionStoryProblem = {
    kind: 'measurement-conversion-story';
    pair: MeasurementConversionPair;
    numberKind: 'integer' | 'decimal';
    sourceSide: 'larger' | 'smaller';
    conversion: MeasurementConversionExactEquality;
    additionalTargetHundredths: number;
    totalTargetHundredths: number;
};

export type MeasurementWordProblemKind =
    | 'length'
    | 'time'
    | 'liquid-volume'
    | 'weight'
    | 'money';

export type MeasurementWordProblemNumberKind = 'integer' | 'fraction' | 'decimal';

export type MeasurementWordProblemUnitId =
    | 'meter'
    | 'hour'
    | 'liter'
    | 'kilogram'
    | 'dollar';

export type MeasurementWordProblemUnit = {
    id: MeasurementWordProblemUnitId;
    singular: string;
    plural: string;
    symbol: string;
    symbolPlacement: 'prefix' | 'suffix';
};

/** Exact measured value. Its numeric value is numerator / denominator. */
export type MeasurementWordProblemValue = {
    numerator: number;
    denominator: number;
};

export type MeasurementWordProblemMeasuredOperand = {
    role: 'measured';
    value: MeasurementWordProblemValue;
};

export type MeasurementWordProblemGroupOperand = {
    role: 'group-count';
    count: number;
};

type MeasurementWordProblemBase = {
    measurementKind: MeasurementWordProblemKind;
    numberKind: MeasurementWordProblemNumberKind;
    unitId: MeasurementWordProblemUnitId;
    answer: MeasurementWordProblemValue;
};

export type MeasurementWordProblemAdditive = MeasurementWordProblemBase & {
    operation: 'addition' | 'subtraction';
    operands: readonly [MeasurementWordProblemMeasuredOperand, MeasurementWordProblemMeasuredOperand];
};

export type MeasurementWordProblemMultiplication = MeasurementWordProblemBase & {
    operation: 'multiplication';
    operands: readonly [MeasurementWordProblemGroupOperand, MeasurementWordProblemMeasuredOperand];
};

export type MeasurementWordProblemDivision = MeasurementWordProblemBase & {
    operation: 'division';
    operands: readonly [MeasurementWordProblemMeasuredOperand, MeasurementWordProblemGroupOperand];
};

export type MeasurementWordProblem =
    | MeasurementWordProblemAdditive
    | MeasurementWordProblemMultiplication
    | MeasurementWordProblemDivision;

export type MeasurementNumberLineKind = MeasurementWordProblemKind;
export type MeasurementNumberLineUnitId = MeasurementWordProblemUnitId;

/** Exact number-line value. Its numeric value is numerator / denominator. */
export type MeasurementNumberLineValue = {
    numerator: number;
    denominator: number;
};

export type MeasurementNumberLineProblem = {
    measurementKind: MeasurementNumberLineKind;
    numberKind: 'fraction' | 'decimal';
    unitId: MeasurementNumberLineUnitId;
    tickValues: readonly MeasurementNumberLineValue[];
    targetIndex: number;
};

export type MeasurementLengthDifferenceProblem = {
    longerLength: number;
    shorterLength: number;
    difference: number;
    unitId: 'centimeter';
};

export type MeasurementAttributeProblem = {
    attribute: 'length' | 'height' | 'weight';
};

export type MeasurementCompareProblem = {
    attribute: 'length' | 'weight';
    relation: 'greater' | 'less';
    magnitudes: {
        smaller: number;
        larger: number;
    };
};

export type MeasuredQuantityUnit = 'euro' | 'metre' | 'minute' | 'kilogram' | 'square-metre' | 'cubic-metre';

/** Four measurements in the same written unit. The first two readings may coincide. */
export type MeasuredQuantitySetProblem = {
    kind: 'measured-quantity-set';
    unit: MeasuredQuantityUnit;
    values: readonly [number, number, number, number];
};

export type MeasurementOrderProblem = {
    magnitudes: readonly [number, number, number];
    direction: 'ascending' | 'descending';
};

export type LengthComparisonRelation = 'longer' | 'shorter';

export type MediatedLengthComparisonProblem = {
    premises: [
        {subject: 'A'; relation: LengthComparisonRelation; reference: 'B'},
        {subject: 'B'; relation: LengthComparisonRelation; reference: 'C'}
    ];
    askedRelation: LengthComparisonRelation;
    answer: 'A' | 'C';
};

export type LegacyComparisonProblem = {
    num1: number;
    num2: number;
    relation: 'less' | 'greater' | 'equal';
};

export type MultiDigitComparisonEvidence =
    | {
        kind: 'first-difference';
        placeName: WholeNumberPlaceName;
        exponent: 0 | 1 | 2 | 3 | 4 | 5 | 6;
        leftDigit: number;
        rightDigit: number;
        leftPlaceValue: number;
        rightPlaceValue: number;
    }
    | {
        kind: 'all-equal';
    };

export type MultiDigitComparisonProblem = {
    task: 'multi-digit-place-value-comparison';
    num1: number;
    num2: number;
    relation: 'less' | 'greater' | 'equal';
    evidence: MultiDigitComparisonEvidence;
};

export type ComparisonProblem = LegacyComparisonProblem | MultiDigitComparisonProblem;

export type OrderingProblem = {
    numbers: readonly number[];
};

export type LegacyWritingProblem = {
    number: number;
};

export type MultiDigitWritingProblem = {
    number: number;
    placeValues: WholeNumberPlaceValue[];
};

export type WritingProblem =
    | LegacyWritingProblem
    | MultiDigitWritingProblem;

/** A whole-number length measured from a zero origin in unit intervals. */
export type WholeNumberLengthProblem = Readonly<{
    kind: 'whole-number-length';
    origin: 0;
    endpoint: number;
    unit: 1;
}>;

/** Shared payload accepted by the number-line view for representation and pair arithmetic. */
export type NumberLineProblem = WholeNumberLengthProblem | ArithmeticPairProblem;

export type TimeIntervalSeconds = 1 | 60 | 1800 | 3600;

export type TimeProblem = {
    secondsSinceMidnight: number;
    intervalSeconds: TimeIntervalSeconds;
    period?: 'ante-meridiem' | 'post-meridiem';
};

export type ElapsedTimeProblem = {
    startMinutesSinceMidnight: number;
    endMinutesSinceMidnight: number;
    elapsedMinutes: number;
    minutesToNextHour: number;
    minutesAfterHour: number;
    crossesHour: true;
};

export type TimeIntervalWordProblem = {
    operation: 'addition' | 'subtraction';
    startTime: string;
    endTime: string;
    elapsedMinutes: number;
    referenceHour: number;
    startOffsetMinutes: number;
    endOffsetMinutes: number;
};

export type LiquidVolumeMeasurementProblem = {
    measurementKind: 'liquid-volume';
    object: 'measuring-jug';
    unit: 'L';
    value: number;
    capacity: number;
    tickStep: 1;
};

export type MassMeasurementProblem = {
    measurementKind: 'mass';
    object: 'apple' | 'book' | 'toy-car' | 'watermelon' | 'backpack' | 'suitcase';
    unit: 'g' | 'kg';
    value: number;
    instrument: 'digital-scale';
};

export type MassVolumeMeasurementProblem = LiquidVolumeMeasurementProblem | MassMeasurementProblem;

export type LiquidVolumeEstimateProblem = {
    measurementKind: 'liquid-volume';
    container: 'water-bottle' | 'juice-carton' | 'watering-can' | 'bucket';
    unit: 'L';
    estimateLiters: 1 | 2 | 5 | 10;
    referenceLiters: 1;
};

export type MassEstimateProblem = {
    measurementKind: 'mass';
    object: 'crayon' | 'apple' | 'book' | 'backpack' | 'chair' | 'bicycle';
    unit: 'g' | 'kg';
    estimate: number;
    referenceCount: number;
    referenceObject: 'paperclip' | 'one-kilogram-bag';
    referenceValue: 1;
};

export type MassVolumeEstimateProblem = LiquidVolumeEstimateProblem | MassEstimateProblem;

export type CurrencyItem = {
    kind: 'coin' | 'banknote';
    denominationCents: number;
    count: number;
};

export type CurrencyAmount = {
    items: CurrencyItem[];
    totalCents: number;
};

export type CurrencyArithmeticProblem = {
    operation: 'addition' | 'subtraction';
    amounts: [CurrencyAmount, CurrencyAmount];
    answerCents: number;
};

export type MeasurementObservation = {
    object: 'pencil' | 'crayon' | 'ribbon' | 'key' | 'brush' | 'block';
    value: number;
};

export type MeasurementExtremaRelation = {
    operation: 'addition' | 'subtraction';
    shortest: number;
    longest: number;
    answer: number;
};

/**
 * Six lengths in one measurement unit and plot frame. `subdivisions` is the
 * denominator of the unit lattice: every observation has an integer value
 * when multiplied by it. For fractional denominators (2, 4, or 8), at least
 * one observation has an odd scaled numerator, witnessing that exact
 * denominator rather than only a coarser fraction.
 */
export type MeasurementDataProblem = {
    unit: 'cm' | 'in';
    subdivisions: 1 | 2 | 4 | 8;
    observations: MeasurementObservation[];
};

export type MeasurementExtremaProblem = MeasurementDataProblem & {
    extremaRelation: MeasurementExtremaRelation;
};

/**
 * Every numerator is an exact count of 1/denominator cups. Binary operands
 * identify plotted beaker levels: addition uses the two least-filled beakers,
 * and subtraction uses the fullest and second-least-filled beakers. Those
 * ranked levels are unambiguous. Multiplication uses the unique modal level;
 * its frequency equals the number of observations at that level. Division
 * redistributes the sum of all five plotted amounts equally into five beakers.
 * Each result is exact on the same denominator lattice.
 */
export type MeasurementLinePlotFractionRelation =
    | {operation: 'addition'; operandNumerators: readonly [number, number]; resultNumerator: number}
    | {operation: 'subtraction'; minuendNumerator: number; subtrahendNumerator: number; resultNumerator: number}
    | {operation: 'multiplication'; operandNumerator: number; frequency: number; resultNumerator: number}
    | {operation: 'division'; totalNumerator: number; recipientCount: 5; shareNumerator: number};

/**
 * Five identical beakers of liquid measured in cups in one frame. Each
 * observation is a positive safe integer numerator in the shared 1/d cup
 * lattice (d = denominator) and fits from 1 through 3 cups. At least one
 * observation has an odd numerator, witnessing the exact selected half,
 * quarter, or eighth denominator. The relation's selected plotted operands
 * and result retain that denominator witness. Arithmetic and any division
 * intermediate are exact integer-numerator equalities; the view chooses the
 * story wording, unknowns, and solution presentation.
 */
export type MeasurementLinePlotFractionProblem = {
    kind: 'beaker-liquid-line-plot';
    unit: 'cup';
    denominator: 2 | 4 | 8;
    observationNumerators: readonly [number, number, number, number, number];
    relation: MeasurementLinePlotFractionRelation;
};

export type CubeBuildingHeight = 0 | 1 | 2 | 3;
export type CubeBuildingRow = readonly [CubeBuildingHeight, CubeBuildingHeight, CubeBuildingHeight];

/** Rows run from back to front and columns run left to right as seen from the front. */
export type CubeBuildingGrid = readonly [CubeBuildingRow, CubeBuildingRow, CubeBuildingRow];

/** The plan and two nonmatching buildings in the same orientation and with the same cube count. */
export type CubeBuildingPlanProblem = Readonly<{
    kind: 'cube-building-plan';
    plan: CubeBuildingGrid;
    alternatives: readonly [footprint: CubeBuildingGrid, heights: CubeBuildingGrid];
}>;

export type UnitCubeCell = {
    column: number;
    row: number;
    layer: number;
};

/**
 * A complete packing by congruent unit cubes. `generic` defines one abstract
 * length unit u; the other identifiers use centimeters, inches, or feet.
 * Every cube has edge length 1 in that linear unit, face area 1 square unit,
 * and volume 1 corresponding cubic unit.
 *
 * `occupiedCells` lists every integer coordinate in the Cartesian product
 * [0, columns) × [0, rows) × [0, layers), exactly once, ordered first by
 * layer, then row, then column. Each coordinate denotes the closed side-1
 * cube at that position. Their interiors do not overlap, shared faces may
 * touch, and their union fills the bounded solid without gaps. `cubeCount`
 * equals both the number of cells and columns × rows × layers, so the solid's
 * volume is exactly `cubeCount` cubic units. When present, `countingTrace`
 * bijectively enumerates `occupiedCells` in the same canonical order with
 * ordinals 1 through `cubeCount`; basic packings omit it. Views choose the
 * learner action rather than the generator encoding a prompt or blank.
 */
export type UnitCubeVolumeProblem = {
    kind: 'unit-cube-packing';
    unitId: 'generic' | 'cm' | 'in' | 'ft';
    unitCubeEdgeLength: 1;
    bounds: {columns: 2 | 3 | 4; rows: 2 | 3; layers: 1 | 2};
    occupiedCells: readonly UnitCubeCell[];
    countingTrace?: readonly {cell: UnitCubeCell; ordinal: number}[];
    cubeCount: number;
};

/** Measurements supplied for a volume formula; both forms describe the same prism. */
export type RectangularPrismMeasuredInput =
    | Readonly<{
        kind: 'three-edges';
        lengthUnits: number;
        widthUnits: number;
        heightUnits: number;
    }>
    | Readonly<{
        kind: 'base-area-height';
        baseAreaSquareUnits: number;
        heightUnits: number;
    }>;

export type RectangularPrismCellGroup = Readonly<{
    index: number;
    cells: readonly Readonly<UnitCubeCell>[];
    cubeCount: number;
}>;

/**
 * Exact packing and product witnesses for one rectangular prism. The abstract
 * linear unit is u: every occupied cell is a side-1 cube of volume 1 u³.
 * `occupiedCells` contains every coordinate in [0, length) × [0, width) ×
 * [0, height) exactly once, in layer-row-column order. The cubes have disjoint
 * interiors and fill the prism without gaps. `heightLayers` partitions those
 * cells by layer index, in ascending order, with length × width cells each.
 *
 * The exact equalities are baseAreaSquareUnits = length × width and
 * cubeCount = volumeCubicUnits = length × width × height =
 * baseAreaSquareUnits × height. The measured input repeats the corresponding
 * canonical values and identifies whether a formula receives three edge
 * lengths or the two operands base area and height. When present,
 * `countedPackingEquivalence` explicitly connects the complete packing to
 * measured volume: cubesPerLayer = length × width = baseAreaSquareUnits,
 * layerCount = height, countedCubes = cubesPerLayer × layerCount = cubeCount,
 * and countedVolumeCubicUnits = countedCubes × 1 = volumeCubicUnits.
 * `modeledTripleProduct`, when present, binds the ordered three factors
 * length, width, height to the same unit-cube layer geometry and their product.
 * These two relation witnesses are mutually exclusive and require three-edge
 * measured input. An associative regrouping requires `modeledTripleProduct`.
 * If present,
 * `associativeRegrouping` partitions the same occupied cells by column into
 * length slices of width × height cells and witnesses
 * (length × width) × height = length × (width × height).
 * All counts, dimensions, and products are positive safe integers. The payload
 * contains no prompt, unknown, or solution wording; views choose the task.
 */
export type IntegerRectangularPrismVolumeProblem = Readonly<{
    kind: 'rectangular-prism-volume';
    unitId: 'generic';
    unitCubeEdgeLength: 1;
    dimensions: Readonly<{length: 2 | 3 | 4; width: 2 | 3; height: 2 | 3}>;
    occupiedCells: readonly Readonly<UnitCubeCell>[];
    heightLayers: readonly RectangularPrismCellGroup[];
    baseAreaSquareUnits: number;
    cubeCount: number;
    volumeCubicUnits: number;
    measuredInput: RectangularPrismMeasuredInput;
    countedPackingEquivalence?: Readonly<{
        cubesPerLayer: number;
        layerCount: number;
        countedCubes: number;
        unitCubeVolumeCubicUnits: 1;
        countedVolumeCubicUnits: number;
    }>;
    modeledTripleProduct?: Readonly<{
        factors: readonly [number, number, number];
        cubesPerLayer: number;
        layerCount: number;
        product: number;
    }>;
    associativeRegrouping?: Readonly<{
        widthHeightProduct: number;
        columnSlices: readonly RectangularPrismCellGroup[];
    }>;
}>;

/** Physical positive exact lengths/areas in ORIGINAL u/u², never small-cube counts.
 * At least one supplied quantity is genuinely NONINTEGRAL in the selected branch.
 * Thus the B×h branch cannot hide its only fractional edges behind integer B and h.
 */
export type FractionalRectangularPrismMeasuredInput =
    | Readonly<{kind: 'three-edges'; lengthUnits: AlgebraicScalar;
        widthUnits: AlgebraicScalar; heightUnits: AlgebraicScalar}>
    | Readonly<{kind: 'base-area-height'; baseAreaSquareUnits: AlgebraicScalar;
        heightUnits: AlgebraicScalar}>;

/** Integer INDEX extents. All positive safe integers; C·R and C·R·H are safe.
 * Generic guards do not inherit a sampler-only 4×3×3 budget. Before any iteration or
 * allocation, check safe products and supplied complete array lengths/density.
 */
export type FractionalPrismPackingBounds = Readonly<{
    columns: number; rows: number; layers: number;
}>;

/** Extra Equation-bearing proof, materially absent from bare packing-count output.
 * Count×cube-edge products link each index extent to its ORIGINAL-u edge. The two
 * different per-layer calculations prove the same physical layer volume; their
 * multiplication by H links all layers to the same complete-prism V.
 * Work operands/results are exact provided scalar values, not rendered prose/tasks.
 */
export type FractionalPrismPackingEquivalence = Readonly<{
    /** Ordered C·c=l, R·c=w, H·c=h products. */
    edgeScaleProducts: readonly [ExactCoefficientArithmetic,
        ExactCoefficientArithmetic, ExactCoefficientArithmetic];
    layerVolumeCubicUnits: AlgebraicScalar;
    /** (C·R) small cubes × c³ = physical one-layer volume. */
    countedLayerVolumeProduct: ExactCoefficientArithmetic;
    /** Physical base area B × physical layer thickness c = SAME one-layer volume. */
    measuredLayerVolumeProduct: ExactCoefficientArithmetic;
    /** H × physical layer volume = SAME complete-prism V. */
    completeLayerVolumeProduct: ExactCoefficientArithmetic;
}>;

/** A side-c=1/n packing in the original reference unit u; n>=2, n³ safe.
 * Every AlgebraicScalar is canonical/reduced, safe-storage and strictly positive.
 * This type does NOT reinterpret legacy numeric dimensions as count extents.
 *
 * Complete indexed geometry:
 * occupiedCells is every integer coordinate [0,C)×[0,R)×[0,H), once, in
 * layer-row-column order. heightLayers partitions exactly those cells by layer,
 * ascending; every layer has C·R cells. Cells have physical side c, disjoint
 * interiors and complete union equal to the rectangular prism.
 *
 * Exact physical invariants:
 * l=C/n,w=R/n,h=H/n; B=l·w=C·R/n²; N=C·R·H; V=B·h=N/n³.
 * cube face area=c²; cube volume=c³=1/n³. Integer counts N/C/R/H are NEVER
 * physical u/u²/u³ quantities. Measured inputs repeat their physical canonical
 * fields and satisfy the nonintegral-given rule above. An integer result V is fine.
 *
 * countedPackingEquivalence and modeledTripleProduct are mutually exclusive;
 * either requires three-edge measuredInput. associativeRegrouping requires
 * modeledTripleProduct and supplies C whole column slices of R·H cells each.
 * Its widthHeightProduct is PHYSICAL w·h, not the number R·H of cubes per slice.
 * countingTrace, when present, bijectively enumerates occupiedCells in their
 * canonical order with safe positive integer ordinals 1..N. The fractional bare
 * count profile supplies it; the packing-equivalence profile supplies it AND
 * its additional edge/layer equivalence certificate. Formula/triple profiles
 * omit this selected counting proof while retaining the common count values.
 * No prompt, unknown, given/answer selector, Ability, task flag or label string.
 */
export type FractionalRectangularPrismVolumeProblem = Readonly<{
    kind: 'fractional-rectangular-prism-volume';
    unitId: 'generic';
    partitionDenominator: number;
    unitCubeEdgeLength: AlgebraicScalar;
    unitCubeFaceAreaSquareUnits: AlgebraicScalar;
    unitCubeVolumeCubicUnits: AlgebraicScalar;
    /** c×c=c², then c²×c=c³. No reciprocal-power calculation in the view. */
    unitCubeProducts: Readonly<{
        faceArea: ExactCoefficientArithmetic; volume: ExactCoefficientArithmetic;
    }>;
    packingBounds: FractionalPrismPackingBounds;
    occupiedCells: readonly Readonly<UnitCubeCell>[];
    /** Optional genuine counting relation, same semantics as UnitCubeVolumeProblem.
     * Ordinals count cubes; an ordinal is NOT physical cubic-unit volume. */
    countingTrace?: readonly Readonly<{cell: Readonly<UnitCubeCell>; ordinal: number}>[];
    heightLayers: readonly RectangularPrismCellGroup[];
    cubesPerLayer: number;
    cubeCount: number;
    /** C×R=cubesPerLayer, then cubesPerLayer×H=N. Counts converted to d=1 scalars. */
    countProducts: Readonly<{
        layerCount: ExactCoefficientArithmetic; totalCount: ExactCoefficientArithmetic;
    }>;
    dimensions: Readonly<{length: AlgebraicScalar; width: AlgebraicScalar;
        height: AlgebraicScalar}>;
    baseAreaSquareUnits: AlgebraicScalar;
    volumeCubicUnits: AlgebraicScalar;
    /** l×w=B and B×h=V. Supplies both formula/input variants without view arithmetic. */
    physicalProducts: Readonly<{
        baseArea: ExactCoefficientArithmetic; volume: ExactCoefficientArithmetic;
    }>;
    /** N×c³=V. This is the basic count-to-physical-volume calculation, distinct
     * from the optional complete layer/edge-scale equation equivalence proof. */
    packingVolumeProduct: ExactCoefficientArithmetic;
    measuredInput: FractionalRectangularPrismMeasuredInput;
    countedPackingEquivalence?: FractionalPrismPackingEquivalence;
    modeledTripleProduct?: Readonly<{
        factors: readonly [AlgebraicScalar, AlgebraicScalar, AlgebraicScalar];
        cubesPerLayer: number; layerCount: number; product: AlgebraicScalar;
    }>;
    associativeRegrouping?: Readonly<{
        widthHeightProduct: AlgebraicScalar;
        widthHeightArithmetic: ExactCoefficientArithmetic;
        /** l×(w×h)=V; first grouping is physicalProducts.volume. */
        alternativeVolumeProduct: ExactCoefficientArithmetic;
        columnSlices: readonly RectangularPrismCellGroup[];
    }>;
}>;

/** Integer side-one and exact fractional-scale packings share the same consumer contract. */
export type RectangularPrismVolumeProblem =
    | IntegerRectangularPrismVolumeProblem
    | FractionalRectangularPrismVolumeProblem;

export type CompositePrismPart = Readonly<{
    id: 'left' | 'right';
    origin: Readonly<UnitCubeCell>;
    dimensions: Readonly<{length: 2 | 3 | 4; depth: 2 | 3; height: 2 | 3 | 4}>;
    volumeCubicUnits: number;
}>;

export type CompositePrismPartProduct<Id extends 'left' | 'right'> = Readonly<{
    partId: Id;
    factors: readonly [number, number, number];
    productCubicUnits: number;
}>;

/**
 * A connected stepped solid made from exactly two axis-aligned rectangular
 * prisms, measured in one abstract linear unit u and cubic unit u³. Parts are
 * ordered left, right. The left origin is (0, 0, 0); the right origin is
 * (left.length, 0, 0). They have the same positive depth and unequal heights.
 * Their half-open interiors are disjoint. The explicit shared face is the
 * column plane at left.length with row span [0, depth) and layer span
 * [0, min(left.height, right.height)); it has positive area and zero volume.
 * Thus the two parts meet along a face and exhaust the stepped union with no
 * overlap or unassigned component. Each part volume is exactly length × depth
 * × height, and `volumeSum` adds the left and right volumes to the whole.
 *
 * When present, `calculationEvidence` records both ordered three-factor
 * products and the exact addition equation for the same total. It is a
 * mathematical witness, not a prompt, blank, or requested learner action.
 * All dimensions, areas, and volumes are positive safe integers.
 */
export type CompositePrismVolumeProblem = Readonly<{
    kind: 'composite-prism-volume';
    unitId: 'generic';
    parts: readonly [
        CompositePrismPart & Readonly<{id: 'left'}>,
        CompositePrismPart & Readonly<{id: 'right'}>
    ];
    sharedFace: Readonly<{
        planeColumn: number;
        rowSpan: readonly [0, number];
        layerSpan: readonly [0, number];
        areaSquareUnits: number;
        volumeCubicUnits: 0;
    }>;
    volumeSum: Readonly<{
        addendsCubicUnits: readonly [number, number];
        totalCubicUnits: number;
    }>;
    calculationEvidence?: Readonly<{
        partProducts: readonly [
            CompositePrismPartProduct<'left'>,
            CompositePrismPartProduct<'right'>
        ];
        sumEquation: Readonly<{
            addendsCubicUnits: readonly [number, number];
            resultCubicUnits: number;
        }>;
    }>;
}>;

export type StatisticalCategoryId = 'apple' | 'book' | 'kite';

export type StatisticalCategory = {
    id: StatisticalCategoryId;
    count: number;
};

export type CompoundCard = Readonly<{
    suit: 'clubs' | 'diamonds' | 'hearts' | 'spades';
    rank: number;
}>;

export type CompoundCardCondition = Readonly<{color: 'red' | 'black'}> & (
    | Readonly<{kind: 'color-and-face' | 'color-or-face'}>
    | Readonly<{kind: 'color-and-rank' | 'color-or-rank'; rankGroup: 'numbered' | 'aces'}>
);

/** Indices preserve the event subset inside the ordered elementary sample space. */
export type CompoundEventEvidence = Readonly<{matchingIndices: readonly number[]}> & (
    | Readonly<{
        kind: 'dice';
        condition: Readonly<{kind: 'sum'; total: number}> | Readonly<{kind: 'both-dice'; face: number}>;
        outcomes: readonly (readonly [number, number])[];
    }>
    | Readonly<{
        kind: 'card';
        condition: CompoundCardCondition;
        outcomes: readonly CompoundCard[];
    }>
);

type DonorDigitModel = Readonly<{
    typeADigits: readonly number[];
    otherDigits: readonly number[];
    typeAProbability: SignedRational;
}>;

export type CompoundSimulationProcedure =
    | Readonly<{kind: 'fixed-donors'; model: DonorDigitModel; trialLength: 2 | 3 | 4}>
    | Readonly<{kind: 'stopped-donors'; model: DonorDigitModel; qualifyingPosition: 3 | 4 | 5}>
    | Readonly<{kind: 'card'; deck: readonly CompoundCard[]; condition: CompoundCardCondition}>;

/** Start and end are zero-based offsets into the random digit tape, with the end excluded. */
export type CompoundSimulationTrial = Readonly<{start: number; end: number; hit: boolean}> & (
    | Readonly<{kind: 'donors'; observations: readonly ('A' | 'non-A')[]}>
    | Readonly<{kind: 'card'; cardIndex: number}>
);

export type CompoundBinaryOutcome = 0 | 1;
export type CompoundBinaryProtocol =
    | Readonly<{kind: 'fixed'; rounds: 2 | 3}>
    | Readonly<{kind: 'stopped'; maximumRounds: 2 | 3 | 4; stopOn: CompoundBinaryOutcome}>;

type CompoundChanceKind = Readonly<{kind: 'compound-chance'}>;
export type CompoundProbabilityProblem = CompoundChanceKind & Readonly<{
    profile: 'probability'; evidence: CompoundEventEvidence; probability: SignedRational;
}>;
export type CompoundEventIdentificationProblem = CompoundChanceKind & Readonly<{
    profile: 'identify'; evidence: CompoundEventEvidence;
}>;
export type CompoundTrialEnumerationProblem = CompoundChanceKind & Readonly<{
    profile: 'enumerate';
    experiment: 'coin' | 'color-spinner' | 'number-spinner';
    protocol: CompoundBinaryProtocol;
    records: readonly (readonly CompoundBinaryOutcome[])[];
}>;
export type CompoundSimulationDesignProblem = CompoundChanceKind & Readonly<{
    profile: 'design';
    /** Two donor procedures are present when the question leaves the protocol open. */
    procedures: readonly [CompoundSimulationProcedure, ...CompoundSimulationProcedure[]];
}>;
export type CompoundSimulationEstimateProblem = CompoundChanceKind & Readonly<{
    profile: 'estimate';
    procedure: CompoundSimulationProcedure;
    tape: readonly number[];
    trials: readonly [CompoundSimulationTrial, ...CompoundSimulationTrial[]];
    frequency: Readonly<{hits: number; completedTrials: number; estimate: SignedRational}>;
}>;

export type CompoundChanceProblem = CompoundProbabilityProblem | CompoundEventIdentificationProblem | CompoundTrialEnumerationProblem
    | CompoundSimulationDesignProblem | CompoundSimulationEstimateProblem;

export type ChanceSpinner = Readonly<{
    kind: 'spinner';
    outcomes: readonly Readonly<{id: string; label: string; probability: SignedRational}>[];
}>;

export type ChanceEventAssignment = Readonly<{
    id: string;
    label: string;
    outcomeIndices: readonly number[];
    probability: SignedRational;
}>;

export type ChanceLikelihood = 'impossible' | 'near-zero' | 'near-half' | 'near-one' | 'certain';

export type ChanceEventSelection = Readonly<Omit<ChanceEventAssignment, 'probability'>>;
export type ChanceNumberCube = Readonly<{kind: 'number-cube'; outcomes: readonly number[]}>;
export type ChanceFrequencyLog = Readonly<{
    outcomeIndices: readonly number[];
    counts: readonly number[];
    batches: readonly Readonly<{end: number; hits: number; estimate: SignedRational}>[];
}>;

export type UniformChanceRule = Readonly<{kind: 'even' | 'odd'}> | Readonly<{kind: 'below'; threshold: number}>;

type ChanceProcessKind = Readonly<{kind: 'chance-process'}>;
export type ChanceLikelihoodInterpretationProblem = ChanceProcessKind & Readonly<{
    profile: 'interpret-likelihood'; experiment: ChanceSpinner; assignment: ChanceEventAssignment; likelihood: ChanceLikelihood;
    /** Events containing all, some, and none of the same spinner's outcomes, in that order. */
    vocabularyEvents?: ChanceVocabularyEvents;
}>;
export type ChanceVocabularyEvents = readonly [ChanceEventAssignment, ChanceEventAssignment, ChanceEventAssignment];
export type ChanceLikelihoodVocabularyProblem = ChanceLikelihoodInterpretationProblem & Readonly<{
    vocabularyEvents: ChanceVocabularyEvents;
}>;
export type ChanceLikelihoodOrderProblem = ChanceProcessKind & Readonly<{
    profile: 'order-likelihood'; experiment: ChanceSpinner; assignments: readonly ChanceEventAssignment[]; ascending: readonly (readonly string[])[];
}>;
export type ObservedChanceFrequencyEstimateProblem = ChanceProcessKind & Readonly<{
    profile: 'estimate-observed'; experiment: ChanceNumberCube; event: ChanceEventSelection; log: ChanceFrequencyLog;
}>;
export type SimulatedChanceFrequencyEstimateProblem = ChanceProcessKind & Readonly<{
    profile: 'estimate-simulated'; experiment: ChanceNumberCube; assignment: ChanceEventAssignment; log: ChanceFrequencyLog;
    simulation: Readonly<{digits: readonly number[]; outcomeIndexByDigit: readonly (number | null)[]}>;
}>;
export type ChanceFrequencyEstimateProblem = ObservedChanceFrequencyEstimateProblem | SimulatedChanceFrequencyEstimateProblem;
export type ChanceModelFrequencyProblem = ChanceProcessKind & Readonly<{
    profile: 'model-and-frequencies'; experiment: ChanceSpinner; assignment: ChanceEventAssignment;
    calibration: ChanceFrequencyLog; estimatedOutcomeProbabilities: readonly SignedRational[];
    validation: ChanceFrequencyLog; validationExperiment: ChanceSpinner; validationCondition: 'same-spinner' | 'shifted-weights';
    discrepancy: Readonly<{validation: ChanceFrequencyLog; experiment: ChanceSpinner}>;
    prediction: Readonly<{trialCount: number; expectedHits: SignedRational}>;
}>;
export type UniformChanceModelProblem = ChanceProcessKind & Readonly<{
    profile: 'construct-uniform-model'; experiment: ChanceSpinner; uniformMass: SignedRational; totalProbability: SignedRational;
}>;
export type UniformChanceEventProbabilityProblem = ChanceProcessKind & Readonly<{
    profile: 'uniform-event-probability'; experiment: ChanceSpinner; rule: UniformChanceRule; assignment: ChanceEventAssignment;
    countLaw: Readonly<{favorableCount: number; totalCount: number}>;
}>;
export type ChanceProcessProblem = ChanceLikelihoodInterpretationProblem | ChanceLikelihoodOrderProblem | ChanceFrequencyEstimateProblem
    | ChanceModelFrequencyProblem | UniformChanceModelProblem | UniformChanceEventProbabilityProblem;

export type SamplingTravelGroup = 'early-bus' | 'later-transport';
export type SamplingClub = 'reading-club' | 'art-club' | 'puzzle-club';
export type SamplingMember = Readonly<{id: number; group: SamplingTravelGroup}>;
export type SamplingObservation = Readonly<{id: number; minutes: number; supports: boolean}>;
export type SamplingStatistic = Readonly<{
    kind: 'mean' | 'proportion';
    count: number;
    total: number;
    value: AlgebraicScalar;
}>;
export type SamplingDigitRejection = Readonly<{position: number; reason: 'outside-frame' | 'duplicate'}>;
export type SamplingRosterDraw = Readonly<{
    start: number;
    end: number;
    accepted: readonly number[];
    rejected: readonly SamplingDigitRejection[];
}>;
export type SamplingEstimateSpread = Readonly<{minimum: AlgebraicScalar; maximum: AlgebraicScalar; range: AlgebraicScalar}>;
export type SamplingRosterEstimate = Readonly<{draw: SamplingRosterDraw; estimate: SamplingStatistic}>;
export type SamplingModelEstimate = Readonly<{start: number; end: number; responses: readonly boolean[]; estimate: SamplingStatistic}>;
type PopulationSamplingBase = Readonly<{kind: 'population-samples'; club: SamplingClub; size: 4}>;
export type SamplePopulationObservationProblem = PopulationSamplingBase & Readonly<{
    profile: 'explain'; roster: readonly SamplingMember[]; observations: readonly SamplingObservation[]; finding: SamplingStatistic;
}>;
export type PopulationSamplingFrameProblem = PopulationSamplingBase & Readonly<{
    profile: 'compare'; roster: readonly SamplingMember[]; fullFrame: readonly number[]; restrictedFrame: readonly number[];
}>;
export type SimpleRandomRosterProblem = PopulationSamplingBase & Readonly<{
    profile: 'random'; roster: readonly SamplingMember[]; possibleDraw: readonly number[];
}>;
export type SampleParameterEstimateProblem = PopulationSamplingBase & Readonly<{
    profile: 'infer'; roster: readonly SamplingMember[]; tape: readonly number[]; draw: SamplingRosterDraw;
    observations: readonly SamplingObservation[]; estimate: SamplingStatistic;
    inference?: Readonly<{parameter:'mean-minutes'|'support-proportion'; unobservedMembers:number}>;
}>;
export type RepeatedRosterEstimateProblem = PopulationSamplingBase & Readonly<{
    profile: 'repeated-roster'; roster: readonly SamplingMember[]; observations: readonly SamplingObservation[];
    tape: readonly number[]; samples: readonly SamplingRosterEstimate[]; spread: SamplingEstimateSpread; reference: SamplingStatistic;
}>;
export type RepeatedModelEstimateProblem = PopulationSamplingBase & Readonly<{
    profile: 'repeated-model'; supportingDigits: readonly number[]; probability: AlgebraicScalar;
    tape: readonly number[]; samples: readonly SamplingModelEstimate[]; spread: SamplingEstimateSpread;
}>;
export type RepeatedSamplingEstimateProblem = RepeatedRosterEstimateProblem | RepeatedModelEstimateProblem;
export type PopulationSamplingProblem = SamplePopulationObservationProblem | PopulationSamplingFrameProblem
    | SimpleRandomRosterProblem | SampleParameterEstimateProblem | RepeatedSamplingEstimateProblem;
export type PopulationSamplingProfile = PopulationSamplingProblem['profile'];

export type ComparativeSampleStatistics = 'mean-mad' | 'median-iqr';

export type ComparativeSampleGroup = Omit<NumericalDataProblem, 'relations'>;

export type ComparativeSampleFrame = Readonly<{
    method: 'simple-random-without-replacement';
    frame: readonly Readonly<{unitId: string; value: NumericalDataScalar}>[];
    drawUnitIds: readonly string[];
}>;

type ComparativeSamplesSummary = Readonly<{
    kind: 'comparative-samples';
    statistics: ComparativeSampleStatistics;
    groups: readonly [ComparativeSampleGroup, ComparativeSampleGroup];
}>;
export type DistributionOverlapProblem = ComparativeSamplesSummary & Readonly<{
    profile: 'spread-scaled-overlap';
    commonSpread: NumericalDataScalar;
    centerDifference: ExactCoefficientArithmetic;
    gapInSpreads: ExactCoefficientArithmetic;
    sharedRecordedValues: readonly NumericalDataScalar[];
}>;
export type IndependentPopulationComparisonProblem = ComparativeSamplesSummary & Readonly<{
    profile: 'independent-population-samples';
    sampling: readonly [ComparativeSampleFrame, ComparativeSampleFrame];
    centerOrder: -1 | 0 | 1;
    spreadOrder: -1 | 0 | 1;
    gapToSpreadOrders: readonly [-1 | 0 | 1, -1 | 0 | 1];
}>;
export type ComparativeSamplesProblem = DistributionOverlapProblem | IndependentPopulationComparisonProblem;

export type StatisticalGraphProblem = {
    categories: readonly [StatisticalCategory, StatisticalCategory, StatisticalCategory];
    scale: 1 | 2 | 5 | 10;
    operation?: 'addition' | 'subtraction';
    operandCategoryIds?: [StatisticalCategoryId, StatisticalCategoryId]
        | [StatisticalCategoryId, StatisticalCategoryId, StatisticalCategoryId];
    intermediate?: number;
    answer?: number;
};

// --- Shape Split Problem Types ---

export type ShapeNamingProblem = {
    shape: ShapeNamingName;
    definition?: ShapeDefinition;
};

export type LandmarkLayoutProblem = import('./landmark-layout.ts').LandmarkLayoutProblem;

export type ShapeDissectionSceneProblem = import('./shape-dissection-scene.ts').ShapeDissectionSceneProblem;
export type PlaneModelPartsProblem = import('./plane-model-parts.ts').PlaneModelPartsProblem;
export type SolidModelPartsProblem = import('./solid-model-parts.ts').SolidModelPartsProblem;
export type DimensionedSolidModelProblem = import('./dimensioned-solid-model.ts').DimensionedSolidModelProblem;

export type ShapePositionProblem = {
    relation: 'above' | 'below' | 'beside' | 'nextTo' | 'behind' | 'ahead';
};

export type ShapeEnvShapesProblem = {
    target: string;
    answer: string;
};

export type ShapeClassifyDimProblem = {
    shapeType: '2d' | '3d';
    shape: string;
};

export type ShapeComparisonName =
    | 'triangle'
    | 'square'
    | 'rectangle'
    | 'hexagon'
    | 'circle'
    | 'cube'
    | 'cone'
    | 'cylinder'
    | 'sphere';

export type ShapeComparisonAttribute = 'sides' | 'vertices' | 'faces' | 'edges';

export type ShapeComparisonItem = {
    shape: ShapeComparisonName;
    count: number;
};

export type ShapeCompareAttributesProblem = {
    dimension: '2d' | '3d';
    attribute: ShapeComparisonAttribute;
    shapes: readonly [ShapeComparisonItem, ShapeComparisonItem];
    relation: 'more';
    answer: ShapeComparisonName;
};

export type ShapeSameAttributeProblem = {
    attribute: 'rollable' | 'stackable' | 'foldable';
    answer: 'sphere' | 'cube' | 'rectangle';
};

export type PlaneShapeName =
    | 'circle'
    | 'triangle'
    | 'rhombus'
    | 'square'
    | 'rectangle'
    | 'quadrilateral'
    | 'pentagon'
    | 'hexagon';

export type ShapeNamingName = PlaneShapeName | 'cube' | 'sphere' | 'cone' | 'cylinder';

export type ShapeDefinition = {
    sideCount: 0 | 3 | 4 | 5 | 6;
    vertexCount: 0 | 3 | 4 | 5 | 6;
    closed: true;
    boundary: 'curved' | 'straight';
    equalSides?: boolean;
    rightAngleCount?: 0 | 4;
};

export type ShapeAttributeOption = {
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
    kind: 'defining' | 'non-defining';
};

export type ShapeDefiningAttribute =
    | {kind: 'closed'}
    | {kind: 'boundary'; value: 'curved' | 'straight'}
    | {kind: 'side-count'; value: ShapeDefinition['sideCount']}
    | {kind: 'vertex-count'; value: ShapeDefinition['vertexCount']}
    | {kind: 'equal-sides'; value: true}
    | {kind: 'right-angle-count'; value: 4};

export type ShapeDefiningAttributeClassificationProblem = {
    shape: PlaneShapeName;
    definition: ShapeDefinition;
    definingAttribute: ShapeDefiningAttribute;
    task?: undefined;
};

export type ShapeCountAttribute = 'vertices' | 'angles' | 'equal-faces';

export type ShapeCountOptionName =
    | PlaneShapeName
    | 'cube'
    | 'rectangular-prism'
    | 'triangular-prism'
    | 'square-pyramid';

export type ShapeCountOption = {
    shape: ShapeCountOptionName;
    count: number;
    satisfies: boolean;
};

export type ShapeCountClassificationProblem = {
    task: 'classify-count';
    attribute: ShapeCountAttribute;
    requiredCount: number;
    options: ShapeCountOption[];
};

export type QuadrilateralSubtypeName = 'rhombus' | 'rectangle' | 'square';

export type ShapeCategoryOption = {
    category: 'triangle' | 'quadrilateral' | 'pentagon' | 'hexagon';
    satisfies: boolean;
};

export type ShapeSubsumptionProblem = {
    task: 'classify-quadrilateral-subcategory';
    shape: QuadrilateralSubtypeName;
    definition: ShapeDefinition;
    category: 'quadrilateral';
};

export type ShapeHierarchyCategory = 'quadrilateral' | 'rectangle' | 'rhombus' | 'square';
export type ShapeHierarchyProperty = 'four-straight-sides' | 'four-right-angles' | 'four-equal-sides';
export type ShapeHierarchyVertex = Readonly<{x: number; y: number}>;

export type ShapeHierarchyInheritance =
    | Readonly<{broader: 'rectangle'; narrower: 'square'; property: 'four-right-angles'}>
    | Readonly<{broader: 'rhombus'; narrower: 'square'; property: 'four-equal-sides'}>;

type ShapeHierarchyFigure<K extends string, A extends 0 | 4, E extends boolean,
    M extends readonly ShapeHierarchyCategory[]> = Readonly<{
        kind: K;
        vertices: readonly [
            ShapeHierarchyVertex, ShapeHierarchyVertex,
            ShapeHierarchyVertex, ShapeHierarchyVertex
        ];
        rightAngleCount: A;
        allSidesEqual: E;
        memberships: M;
    }>;

export type ShapeHierarchyClassificationCases = readonly [
    ShapeHierarchyFigure<'other-quadrilateral', 0, false, readonly ['quadrilateral']>,
    ShapeHierarchyFigure<'rectangle-only', 4, false, readonly ['rectangle', 'quadrilateral']>,
    ShapeHierarchyFigure<'rhombus-only', 0, true, readonly ['rhombus', 'quadrilateral']>,
    ShapeHierarchyFigure<'square', 4, true,
        readonly ['square', 'rectangle', 'rhombus', 'quadrilateral']>
];

/**
 * A four-category plane-shape diamond. Each listed attribute holds for every
 * member of that category, and each inclusion means every narrower-category
 * member belongs to the broader category. The square is directly contained in
 * BOTH rectangle and rhombus; both are contained in quadrilateral. The
 * inheritance witness selects a true broader property of the square without
 * prescribing a learner action.
 *
 * `classificationCases` is present only for the ShapeClassification profile.
 * Its four simple quadrilaterals have distinct cyclic integer vertices in a
 * bounded plane grid; squared side lengths and vertex dot products exactly
 * verify the stated equality/right-angle facts and complete memberships.
 * The non-square rectangle and rhombus witness the two distinct branches.
 * When absent, the category relations still form a valid inheritance problem.
 * Views choose prompts, blanks, answer presentation, and diagram layout.
 */
export type ShapeCategoryHierarchyProblem = Readonly<{
    kind: 'shape-category-hierarchy';
    categoryAttributes: Readonly<{
        quadrilateral: readonly ['four-straight-sides'];
        rectangle: readonly ['four-straight-sides', 'four-right-angles'];
        rhombus: readonly ['four-straight-sides', 'four-equal-sides'];
        square: readonly ['four-straight-sides', 'four-right-angles', 'four-equal-sides'];
    }>;
    directInclusions: readonly [
        Readonly<{narrower: 'rectangle'; broader: 'quadrilateral'}>,
        Readonly<{narrower: 'rhombus'; broader: 'quadrilateral'}>,
        Readonly<{narrower: 'square'; broader: 'rectangle'}>,
        Readonly<{narrower: 'square'; broader: 'rhombus'}>
    ];
    inheritance: ShapeHierarchyInheritance;
    classificationCases?: ShapeHierarchyClassificationCases;
}>;

export type ShapeClassificationCoordinate = {
    x: number;
    y: number;
};

export type ShapeClassificationStroke = {
    start: ShapeClassificationCoordinate;
    end: ShapeClassificationCoordinate;
};

export type ShapeClassificationMarker =
    | {
        kind: 'angle-arc';
        center: ShapeClassificationCoordinate;
        radius: number;
        startDegrees: number;
        endDegrees: number;
    }
    | {
        kind: 'right-angle';
        points: [
            ShapeClassificationCoordinate,
            ShapeClassificationCoordinate,
            ShapeClassificationCoordinate
        ];
    }
    | {
        kind: 'parallel';
        strokes: [
            ShapeClassificationStroke,
            ShapeClassificationStroke
        ];
    };

export type ShapeClassificationFigure = {
    vertices: ShapeClassificationCoordinate[];
    sides: ShapeClassificationStroke[];
};

export type ShapeLineRelationOption = {
    figure: ShapeClassificationFigure;
    relations: Array<'parallel' | 'perpendicular'>;
    evidenceStrokes: [ShapeClassificationStroke, ShapeClassificationStroke];
    marker: ShapeClassificationMarker | null;
    satisfies: boolean;
};

export type ShapeLineRelationClassificationProblem = {
    task: 'classify-line-relation';
    criterion: 'parallel' | 'perpendicular';
    options: [
        ShapeLineRelationOption,
        ShapeLineRelationOption,
        ShapeLineRelationOption,
        ShapeLineRelationOption
    ];
};

export type ShapeAngleClassOption = {
    figure: ShapeClassificationFigure;
    angleClasses: Array<'right' | 'acute' | 'obtuse'>;
    angleClass: 'right' | 'acute' | 'obtuse';
    evidenceRays: [ShapeClassificationStroke, ShapeClassificationStroke];
    marker: ShapeClassificationMarker;
    satisfies: boolean;
};

export type ShapeAngleClassificationProblem = {
    task: 'classify-angle-size';
    criterion: 'right' | 'acute' | 'obtuse';
    options: [
        ShapeAngleClassOption,
        ShapeAngleClassOption,
        ShapeAngleClassOption,
        ShapeAngleClassOption
    ];
};

export type ShapeRightTriangleOption = {
    figure: ShapeClassificationFigure;
    angleClasses: Array<'right' | 'acute' | 'obtuse'>;
    angleClass: 'right' | 'acute' | 'obtuse';
    evidenceRays: [ShapeClassificationStroke, ShapeClassificationStroke];
    marker: ShapeClassificationMarker;
    satisfies: boolean;
};

export type RightTriangleCategoryProblem = {
    task: 'classify-right-triangle-category';
    options: [
        ShapeRightTriangleOption,
        ShapeRightTriangleOption,
        ShapeRightTriangleOption,
        ShapeRightTriangleOption
    ];
    category: 'triangle';
};

export type ShapeAttributeClassificationProblem =
    | ShapeDefiningAttributeClassificationProblem
    | ShapeCountClassificationProblem
    | ShapeSubsumptionProblem
    | ShapeLineRelationClassificationProblem
    | ShapeAngleClassificationProblem
    | RightTriangleCategoryProblem;

export type LineSymmetryCoordinate = {
    x: number;
    y: number;
};

export type LineSymmetryCorrespondence = {
    firstVertex: number;
    secondVertex: number;
};

export type LineSymmetryAxis = {
    equation: {
        a: number;
        b: number;
        c: number;
    };
    correspondences: LineSymmetryCorrespondence[];
};

export type LineSymmetryFigure = {
    kind: 'isosceles-triangle' | 'rectangle' | 'square' | 'scalene-triangle' | 'parallelogram';
    vertices: LineSymmetryCoordinate[];
    validAxes: LineSymmetryAxis[];
};

export type ShapeLineSymmetryProblem = {
    figures: LineSymmetryFigure[];
    /** A designated axis whose exact vertex correspondences include fixed points and exchanged pairs. */
    reflectionWitness?: Readonly<{figureKind: LineSymmetryFigure['kind']; axisIndex: number}>;
};

export type ShapeEdgeCompositionProblem = {
    target: 'triangle' | 'square' | 'rectangle' | 'hexagon';
    sides: 3 | 4 | 6;
    corners: 3 | 4 | 6;
};

export type ShapePolygonDefinitionProblem = {
    kind: 'polygon-definition';
    target: Exclude<PlaneShapeName, 'circle' | 'rhombus'>;
    definition: ShapeDefinition;
};

export type ShapeCircleDefinitionProblem = {
    kind: 'circle-definition';
    target: 'circle';
    definition: ShapeDefinition;
};

export type ShapeExcludedQuadrilateralProblem = {
    kind: 'excluded-quadrilateral';
    target: 'quadrilateral';
    definition: ShapeDefinition;
    excludedCategories: ['rhombus', 'rectangle', 'square'];
};

export type ShapeAttributeCountSpecificationProblem = {
    kind: 'attribute-count';
    target: Exclude<PlaneShapeName, 'circle' | 'rhombus'> | 'cube';
    sides: number;
    corners: number;
    attribute: ShapeCountAttribute;
    requiredCount: number;
};

export type ShapeConstructionProblem = ShapePolygonDefinitionProblem | ShapeAttributeCountSpecificationProblem;
export type ConstrainedDrawingPoint = Readonly<{id: string; x: number; y: number}>;

export type ConstrainedFigureDrawingProblem = Readonly<{
    kind: 'constrained-figure';
    profile: 'drawing';
    unit: 'centimeters';
} & (
    | {form: 'triangle'; givens: Readonly<{base: number; height: number; includedAngle: 90}>;
        frame: Readonly<{vertices: readonly [ConstrainedDrawingPoint, ConstrainedDrawingPoint, ConstrainedDrawingPoint]}>}
    | {form: 'right-trapezoid'; givens: Readonly<{bottom: number; top: number; height: number; parallel: true; adjacentAngle: 90}>;
        frame: Readonly<{vertices: readonly [ConstrainedDrawingPoint, ConstrainedDrawingPoint, ConstrainedDrawingPoint, ConstrainedDrawingPoint]}>}
    | {form: 'circle'; givens: Readonly<{radius: number}>;
        frame: Readonly<{center: ConstrainedDrawingPoint; radiusPoint: ConstrainedDrawingPoint}>}
)>;

export type ShapeDrawingDefinitionProblem = ShapePolygonDefinitionProblem | ShapeCircleDefinitionProblem;

export type ShapeCompositionTargetId =
    | 'rectangle'
    | 'square'
    | 'triangle'
    | 'hexagon'
    | 'trapezoid'
    | 'half-circle'
    | 'quarter-circle'
    | 'cube'
    | 'rectangular-prism'
    | 'cone'
    | 'cylinder';

export type ShapeCompositionComponentId =
    | 'small-triangle'
    | 'tiny-triangle'
    | 'eighth-circle-piece'
    | 'sixteenth-circle-piece'
    | 'small-cube'
    | 'half-cone'
    | 'quarter-cone-piece'
    | 'short-cylinder'
    | 'cylinder-segment';

export type ShapeCompositionShapeId = ShapeCompositionTargetId | ShapeCompositionComponentId;

export type ShapeCompositionLeaf = {
    kind: 'primitive';
    shape: ShapeCompositionShapeId;
};

export type ShapeCompositionComposite = {
    kind: 'composite';
    shape: ShapeCompositionShapeId;
    inputs: ShapeCompositionNode[];
};

export type ShapeCompositionNode = ShapeCompositionLeaf | ShapeCompositionComposite;

export type ShapeCompositionRoot = ShapeCompositionComposite & {
    shape: ShapeCompositionTargetId;
};

export type ShapeComposeShapesProblem = {
    compositionTree: ShapeCompositionRoot;
    /** Primitive leaves have depth 0; a composite adds one to its deepest input. */
    compositionDepth: 1 | 2;
};

/** Mathematical regions in a common coordinate frame, independent of their projection. */
export type ShapeAssemblyRegion =
    | {kind: 'polygon'; points: [number, number][]}
    | {kind: 'sector'; radius: number; start: number; end: number}
    | {kind: 'box'; min: [number, number, number]; max: [number, number, number]}
    | {kind: 'radial-solid'; solid: 'cone' | 'cylinder'; radius: number;
        start: number; end: number; bottom: number; top: number};

/** Parts correspond, in order, to the inputs in the semantic composition tree. */
export type ShapeAssembly = {region: ShapeAssemblyRegion; parts: ShapeAssembly[]};

export type ShapeAssemblyProblem = ShapeComposeShapesProblem & {assembly: ShapeAssembly};

export type ShapeCompositionChoiceProblem = ShapeComposeShapesProblem | ShapeAssemblyProblem;

export type FractionShape = 'circle' | 'rectangle';
export type FractionParts = 2 | 3 | 4 | 6 | 8;
export type FractionShareName = 'half' | 'fourth' | 'quarter';

export type FractionNumberLineStep = {
    /** Step endpoints measured in denominator-sized units from zero. */
    fromNumerator: number;
    toNumerator: number;
};

export type FractionNumberLineProblem = {
    task: 'locate-fraction';
    numerator: number;
    denominator: FractionParts;
    wholeCount: 1 | 2;
    steps: FractionNumberLineStep[];
};

export type FractionValue = {
    numerator: number;
    denominator: FractionParts;
};

export type ProperFractionEquivalenceProblem = {
    task: 'relate-equivalent-fractions';
    first: FractionValue;
    second: FractionValue;
    scaleFactor: 2 | 3 | 4;
    relation: 'equal';
};

/** Exact n/n = 1 witness; the numerator and denominator equal the pair's scaleFactor. */
export type FractionUnitMultiplier =
    | {numerator: 2; denominator: 2; value: 1}
    | {numerator: 3; denominator: 3; value: 1}
    | {numerator: 4; denominator: 4; value: 1};

/** The unit-scaling view requires the witness; existing equivalence views accept the base shape. */
export type ProperFractionUnitScalingProblem = ProperFractionEquivalenceProblem & {
    unitMultiplier: FractionUnitMultiplier;
};

export type WholeNumberFractionEquivalenceProblem = {
    task: 'represent-whole-as-fraction';
    wholeNumber: 1 | 2 | 3;
    fraction: FractionValue;
    relation: 'equal';
};

export type DecimalFractionValue = {
    numerator: number;
    denominator: 10 | 100;
};

export type TenthsHundredthsGridCell = {
    index: number;
    row: number;
    column: number;
    tenthGroupIndex: number;
    xPercent: number;
    yPercent: number;
    widthPercent: 10;
    heightPercent: 10 | 100;
    shaded: boolean;
    source: 'first-addend' | 'second-addend' | null;
};

export type TenthsHundredthsGridGroup = {
    source: 'first-addend' | 'second-addend';
    label: string;
    startCell: number;
    cellCount: number;
};

export type TenthsHundredthsGridModel = {
    display: string;
    rows: 1 | 10;
    columns: 10;
    partCount: 10 | 100;
    shadedCount: number;
    groups: TenthsHundredthsGridGroup[];
    cells: TenthsHundredthsGridCell[];
};

export type TenthsToHundredthsProblem = {
    task: 'tenths-to-hundredths';
    tenths: DecimalFractionValue & {denominator: 10};
    hundredths: DecimalFractionValue & {denominator: 100};
    scaleFactor: 10;
    sharedWhole: 1;
    relation: 'equal';
};

export type FractionEquivalenceProblem =
    | ProperFractionUnitScalingProblem
    | WholeNumberFractionEquivalenceProblem
    | TenthsToHundredthsProblem;

export type FractionScalingProblem = ProperFractionUnitScalingProblem | TenthsToHundredthsProblem;
export type FractionReferenceQuantitiesProblem = import('./fraction-reference-quantities.ts').FractionReferenceQuantitiesProblem;

export type FractionLineProblem = FractionNumberLineProblem | FractionEquivalenceProblem;

export type LegacyFractionComparisonProblem = {
    task: 'compare-fractions';
    first: FractionValue;
    second: FractionValue;
    family: 'common-denominator' | 'common-numerator';
    relation: 'greater' | 'less';
    sharedWhole: 1;
};

export type UnlikeFractionComparisonProblem = {
    task: 'compare-unlike-fractions';
    first: FractionValue;
    second: FractionValue;
    relation: 'greater' | 'equal' | 'less';
    strategy: 'benchmark-half';
    sharedWhole: 1;
    benchmark: {
        numerator: 1;
        denominator: 2;
    };
    firstBenchmarkRelation: 'greater' | 'equal' | 'less';
    secondBenchmarkRelation: 'greater' | 'equal' | 'less';
};

export type FractionComparisonProblem =
    | LegacyFractionComparisonProblem
    | UnlikeFractionComparisonProblem;

export type FractionBenchmarkRational = Readonly<{
    numerator: number;
    denominator: number;
}>;

export type FractionBenchmarkQuarterTick = 0 | 1 | 2 | 3 | 4;

export type FractionBenchmarkOperand = Readonly<{
    value: FractionBenchmarkRational;
    lowerTick: FractionBenchmarkQuarterTick;
    upperTick: FractionBenchmarkQuarterTick;
    relationToHalf: 'less' | 'equal' | 'greater';
}>;

/**
 * Exact same-whole fraction arithmetic with quarter-unit reference bounds.
 * Operands are proper, positive fractions with positive safe-integer
 * denominators (including fifths); all stored rationals have positive safe-
 * integer denominators and are in lowest terms. Each operand lies between
 * lowerTick/4 and upperTick/4, inclusively. Equal ticks mean an exact quarter;
 * otherwise the ticks are adjacent. `relationToHalf` compares the same operand
 * to 2/4. All comparisons use the one unit identified by `sharedWhole`.
 *
 * `exactResult` is first ± second. For addition, the closed result bounds are
 * (first.lowerTick + second.lowerTick)/4 through
 * (first.upperTick + second.upperTick)/4. For subtraction, they are
 * (first.lowerTick - second.upperTick)/4 through
 * (first.upperTick - second.lowerTick)/4. The sampled values and bounds are
 * nonnegative. A reasonable candidate equals the exact result; an
 * unreasonable one lies strictly outside these bounds.
 *
 * `approximation` is present only in the NumericApproximation mathematical
 * profile. Its ticks are nearest quarter replacements (upper wins a tie), at
 * least one replacement differs from its operand, and `estimatedResult` is
 * their exact sum or difference. This is mathematical evidence, not a prompt,
 * selected unknown, or answer wording; both views accept either profile.
 */
export type FractionBenchmarkArithmeticProblem = Readonly<{
    kind: 'fraction-benchmark-arithmetic';
    operation: 'addition' | 'subtraction';
    sharedWhole: 1;
    first: FractionBenchmarkOperand;
    second: FractionBenchmarkOperand;
    exactResult: FractionBenchmarkRational;
    resultBounds: Readonly<{
        lower: FractionBenchmarkRational;
        upper: FractionBenchmarkRational;
    }>;
    candidate: Readonly<{
        value: FractionBenchmarkRational;
        judgment: 'reasonable' | 'unreasonable';
    }>;
    approximation?: Readonly<{
        kind: 'nearest-quarter';
        firstTick: FractionBenchmarkQuarterTick;
        secondTick: FractionBenchmarkQuarterTick;
        estimatedResult: FractionBenchmarkRational;
    }>;
}>;

/** Exact, nonnegative quotient value. A denominator is positive; the original
 * division form may deliberately be unreduced, including 0/b and a multiple
 * of b written as a/b. All components are safe integers. */
export type FractionQuotientValue = Readonly<{
    numerator: number;
    denominator: number;
}>;

/** The dimensioned story equality is groupCount × measurePerGroup = totalMeasure. */
export type FractionQuotientEquationWitness = Readonly<{
    totalMeasure: FractionQuotientValue;
    groupCount: FractionQuotientValue;
    measurePerGroup: FractionQuotientValue;
}>;

type FractionQuotientCommon = Readonly<{
    /** The original operand roles are retained; dividend ÷ divisor = quotient. */
    dividend: FractionQuotientValue;
    divisor: FractionQuotientValue;
    quotient: FractionQuotientValue;
    /** Explicit exact reconstruction, quotient × divisor = dividend. */
    inverse: Readonly<{
        quotientFactor: FractionQuotientValue;
        divisorFactor: FractionQuotientValue;
        reconstructedDividend: FractionQuotientValue;
    }>;
    /** Present only when a contextual equation is a selected mathematical profile. */
    equationWitness?: FractionQuotientEquationWitness;
    /** Present only for the expanded inverse-multiplication profile. */
    multiplicationWitness?: Readonly<{
        /** Raw numerator and denominator products before any reduction. */
        unreducedProduct: FractionQuotientValue;
        reconstructedDividend: FractionQuotientValue;
    }>;
}>;

/**
 * Exact, Ability-neutral whole-sharing and whole-by-unit-fraction division. All values are
 * nonnegative; divisors are nonzero. Whole counts and original unit-fraction
 * denominators are small enough to draw: whole counts are at most 6, integer
 * divisors are 1–6, unit-fraction denominators are 2–6, and explicit part
 * counts are at most 36. A rational equality means cross-product equality,
 * never binary floating-point approximation.
 *
 * In whole-by-whole, a whole units divided among b recipients gives the
 * unreduced quotient a/b, even when a is zero or divisible by b. Cutting each
 * whole into b parts gives a×b total parts and a parts per recipient.
 * In whole-by-unit-fraction, n whole measured units contain n×b groups of
 * size 1/b; n may be zero. Unit-fraction dividends have separate partition
 * and sharing contracts below.
 * These original roles and typed quantity units support sharing and group-count
 * stories without embedding task wording, a requested unknown, or answer prose.
 *
 * `inverse` always reconstructs the dividend exactly from the original
 * divisor and quotient. The optional `equationWitness` records the contextual
 * equality, with groupCount=divisor and measurePerGroup=quotient for sharing,
 * or groupCount=quotient and measurePerGroup=divisor for group counting. The
 * optional `multiplicationWitness` records the literal numerator/denominator
 * product of quotient and divisor before reduction, equal to the dividend.
 */
export type FractionQuotientProblem = FractionQuotientCommon & Readonly<{kind: 'fraction-quotient'}> & (
    | Readonly<{
        orientation: 'whole-by-whole';
        model: Readonly<{
            kind: 'equal-sharing';
            wholeUnitCount: number;
            recipientCount: number;
            partsPerWhole: number;
            totalParts: number;
            partsPerRecipient: number;
        }>;
        story: Readonly<{
            material: 'ribbon' | 'rope';
            measureUnit: 'meter';
            recipientUnit: 'person';
        }>;
    }>
    | Readonly<{
        orientation: 'whole-by-unit-fraction';
        model: Readonly<{
            kind: 'unit-part-group-count';
            wholeUnitCount: number;
            partsPerWhole: number;
            groupCount: number;
        }>;
        story: Readonly<{
            material: 'ribbon' | 'rope';
            measureUnit: 'meter';
            groupUnit: 'piece';
        }>;
    }>
);

/** One unit is partitioned into b parts and then b*n fine parts; n of the
 * fine parts comprise the original dividend, with one allocated per recipient. */
export type FractionUnitPartitionProblem = FractionQuotientCommon & Readonly<{
    kind: 'fraction-unit-partition';
    orientation: 'unit-fraction-by-whole';
    model: Readonly<{kind: 'unit-part-sharing'; wholePartitionCount: number;
        recipientCount: number; refinedPartitionCount: number; sharedFineParts: number}>;
    story: Readonly<{material: 'ribbon' | 'rope'; measureUnit: 'meter'; recipientUnit: 'person'}>;
}>;

/** The GIVEN fractional amount is shared among n recipients. Its exact share
 * is 1/(b*n), but that denominator is not an assessed whole-unit part count. */
export type FractionUnitSharingProblem = FractionQuotientCommon & Readonly<{
    kind: 'fraction-unit-sharing';
    orientation: 'unit-fraction-by-whole';
    recipientCount: number;
    story: Readonly<{material: 'ribbon' | 'rope'; measureUnit: 'meter'; recipientUnit: 'person'}>;
}>;

export type FractionPartitionQuotientProblem = FractionQuotientProblem | FractionUnitPartitionProblem;
export type FractionSharingQuotientProblem = FractionQuotientProblem | FractionUnitSharingProblem;
export type FractionQuotientContent = FractionQuotientProblem | FractionUnitPartitionProblem | FractionUnitSharingProblem;

export type FractionDivisionContext =
    | {
        kind: 'sharing';
        material: 'juice';
        measureUnit: 'liter';
        groupUnit: 'batch';
        totalMeasure: FractionQuotientValue;
        groupCount: FractionQuotientValue;
        measurePerGroup: FractionQuotientValue;
    }
    | {
        kind: 'measured-groups';
        material: 'juice';
        measureUnit: 'liter';
        groupUnit: 'serving';
        totalMeasure: FractionQuotientValue;
        groupCount: FractionQuotientValue;
        measurePerGroup: FractionQuotientValue;
    }
    | {
        kind: 'rectangle';
        lengthUnit: 'meter';
        areaUnit: 'square meter';
        area: FractionQuotientValue;
        firstSide: FractionQuotientValue;
        secondSide: FractionQuotientValue;
    };

/**
 * General nonnegative fraction division retains the original expressed operand forms.
 * Fraction roles have denominator 2, 3, 4 or 6; integer roles have denominator 1.
 * Operand magnitudes are at most 4 and the divisor is positive. The quotient is reduced;
 * reciprocal is the literal original d/c and reciprocalProduct is the literal ad/bc.
 * Inverse and optional mathematical witnesses preserve exact cross-product equality.
 *
 * The numerical model uses LCM(b,d) ticks per whole, independently of physical units.
 * Groups have width divisorTicks; filledTicks equals that width except in the final
 * partial group. Their contiguous intervals cover the dividend, and coverageTicks
 * includes both the full final group frame and a divisor reference. Zero has no groups.
 * Contexts assign the same canonical values to truthful physical roles; sharing uses
 * divisor batches, measured groups use quotient servings-worth, and rectangles have
 * positive area, first side = divisor, second side = quotient, with aspect at most 6.
 * No field selects a learner task or a requested unknown.
 */
export type FractionDivisionRelationProblem = {
    kind: 'fraction-division-relation';
    operandProfile: 'fraction-by-fraction' | 'fraction-by-integer' | 'integer-by-fraction';
    dividend: FractionQuotientValue;
    divisor: FractionQuotientValue;
    quotient: FractionQuotientValue;
    reciprocal: FractionQuotientValue;
    reciprocalProduct: FractionQuotientValue;
    inverse: {
        quotientFactor: FractionQuotientValue;
        divisorFactor: FractionQuotientValue;
        reconstructedDividend: FractionQuotientValue;
    };
    model: {
        kind: 'common-unit-groups';
        ticksPerWhole: number;
        dividendTicks: number;
        divisorTicks: number;
        completeGroups: number;
        remainderTicks: number;
        fractionalGroup: FractionQuotientValue;
        coverageTicks: number;
        groups: {startTick: number; endTick: number; filledTicks: number}[];
    };
    context: FractionDivisionContext;
    equationWitness?: {
        firstFactor: FractionQuotientValue;
        secondFactor: FractionQuotientValue;
        product: FractionQuotientValue;
    };
    multiplicationWitness?: {
        unreducedProduct: FractionQuotientValue;
        reconstructedDividend: FractionQuotientValue;
    };
};

/** The five shared division tasks preserve the legacy producer while admitting general operands. */
export type FractionDivisionProblem = FractionQuotientContent | FractionDivisionRelationProblem;

/** Positive exact rational value; original operand forms need not be reduced. */
export type FractionProductValue = Readonly<{
    numerator: number;
    denominator: number;
}>;

export type FractionProductFractionOperand = Readonly<{
    form: 'fraction';
    numerator: number;
    denominator: number;
}>;

export type FractionProductMixedOperand = Readonly<{
    form: 'mixed';
    whole: number;
    fractionNumerator: number;
    denominator: number;
    improperNumerator: number;
}>;

type FractionProductCommon = Readonly<{
    sharedWhole: 1;
    /** Dimensionless a/b factor and measured reference quantity q. */
    multiplierValue: FractionProductValue;
    quantityValue: FractionProductValue;
    product: FractionProductValue;
    /** One measured length supplies the reference for every equal part and result. */
    context: Readonly<{
        material: 'ribbon' | 'rope';
        measureUnit: 'meter';
    }>;
    partition: Readonly<{
        /** b equal parts divide each copy of q itself, even when q is fractional. */
        equalPartsPerCopy: number;
        /** a selected q/b parts; mixed a/b uses its improper numerator. */
        selectedPartCount: number;
        /** The least number of q copies able to contain all selected parts. */
        copyCount: number;
        availablePartCount: number;
        onePartValue: FractionProductValue;
    }>;
    /** Explicit dimensioned equality in the Area.Equation mathematical profile. */
    equationWitness?: Readonly<{
        factor: FractionProductValue;
        referenceMeasure: FractionProductValue;
        productMeasure: FractionProductValue;
        measureUnit: 'meter';
    }>;
}>;

/**
 * Ability-neutral fraction-of-quantity multiplication. All integer components
 * are positive safe integers except a mixed operand's whole, which is at least
 * one. Fraction factors may be proper or improper. Fraction-form q may also be
 * a whole value written with denominator one; contextual word profiles use two
 * noninteger factors. Mixed-form profiles retain both original mixed notations
 * and their exact improper values, with improperNumerator = whole × denominator
 * + fractionNumerator and 0 < fractionNumerator < denominator. In the fraction
 * arm, each canonical value repeats its original numerator and denominator
 * exactly, without reducing them; in the mixed arm, its numerator is the
 * corresponding improperNumerator and its denominator is unchanged. This
 * preserves the selected-part count named by the original factor.
 *
 * Let multiplierValue = a/b and quantityValue = q. The partition witness has
 * equalPartsPerCopy = b, selectedPartCount = a, copyCount = ceil(a/b),
 * availablePartCount = copyCount × b and onePartValue = q/b.
 * The derivation family additionally carries scaledQuantity = a × q.
 * Each copy is the entire measured quantity q, divided
 * into b equal parts; exactly a of these parts are selected across the copies.
 * Thus product = a × (q/b) = (a × q)/b. All equalities are exact rational
 * cross-products. The numerator and denominator have distinct model roles,
 * including when the multiplier is improper or written as a mixed number.
 * For legible models, 2 ≤ b ≤ 6, 1 ≤ a < 3b, 1 ≤ copyCount ≤ 3, and
 * availablePartCount ≤ 18. The measured quantity q is positive and at most
 * six units; its original denominator is at most six.
 * `equationWitness`, when present, repeats multiplierValue × quantityValue =
 * product as factor × referenceMeasure = productMeasure with meter units; no prompt, blank, or requested
 * reasoning is stored in the payload. Each leaf accepts both operand forms
 * and both presence states of the optional witness within its named family.
 */
type FractionProductOperandForms = (
    | Readonly<{
        operandForm: 'fractions';
        multiplier: FractionProductFractionOperand;
        quantity: FractionProductFractionOperand;
    }>
    | Readonly<{
        operandForm: 'mixed-numbers';
        multiplier: FractionProductMixedOperand;
        quantity: FractionProductMixedOperand;
    }>
);

/** Equal-part product with the equivalent multiply-first derivation a*q/b. */
export type FractionProductProblem = FractionProductCommon & FractionProductOperandForms & Readonly<{
    kind: 'fraction-product';
    partition: FractionProductCommon['partition'] & Readonly<{
        /** a × q, before division by b. */
        scaledQuantity: FractionProductValue;
    }>;
}>;

/** The exact product of a selected q/b parts, without an additional a*q subtotal. */
export type FractionProductRelationProblem = FractionProductCommon & FractionProductOperandForms & Readonly<{
    kind: 'fraction-product-relation';
}>;

export type FractionProductContent = FractionProductProblem | FractionProductRelationProblem;

/** An exact positive rational measured in the outer rectangle's chosen unit. */
export type FractionRectangleAreaRational = Readonly<{
    numerator: number;
    denominator: number;
}>;

/** Zero-based cell in the complete Cartesian grid of congruent square tiles. */
export type FractionRectangleTileCell = Readonly<{
    row: number;
    column: number;
}>;

/** Common exact side product; rational forms are deliberately not reduced. */
export type FractionRectangleProduct = Readonly<{
    linearUnit: 'unit';
    squareUnit: 'square-unit';
    outerRectangle: Readonly<{
        length: FractionRectangleAreaRational;
        width: FractionRectangleAreaRational;
    }>;
    areaSquareUnits: FractionRectangleAreaRational;
}>;

/** The sides and their product, without an unassessed tile or lattice proof. */
export type FractionRectangleAreaProblem = FractionRectangleProduct & Readonly<{
    kind: 'fraction-rectangle-area';
}>;

/** A side product measured on an exact fractional lattice of step 1/lcm(b,d). */
export type FractionRectangleLatticeProductProblem = FractionRectangleProduct & Readonly<{
    kind: 'fraction-rectangle-lattice-product';
    lattice: Readonly<{
        step: FractionRectangleAreaRational;
        partitionDenominator: number;
        rows: number;
        columns: number;
    }>;
}>;

/**
 * A complete square-tile equality proof. Every required tile/count/row quantity
 * is canonical mathematical evidence, independently of the view's learner action.
 */
export type FractionRectangleTilingProblem = FractionRectangleProduct & Readonly<{
    kind: 'fraction-rectangle-tiling';
    tileGrid: Readonly<{
        partitionDenominator: number;
        squareTile: Readonly<{
            side: FractionRectangleAreaRational;
            areaSquareUnits: FractionRectangleAreaRational;
        }>;
        rows: number;
        columns: number;
        tileCount: number;
        cells: readonly FractionRectangleTileCell[];
        tiledAreaSquareUnits: FractionRectangleAreaRational;
    }>;
    tileProof: Readonly<{
        tileCount: number;
        tileAreaSquareUnits: FractionRectangleAreaRational;
        oneRowAreaSquareUnits: FractionRectangleAreaRational;
        countedAreaSquareUnits: FractionRectangleAreaRational;
        sideProductAreaSquareUnits: FractionRectangleAreaRational;
    }>;
}>;

export type FractionRectangleContent = FractionRectangleAreaProblem
    | FractionRectangleLatticeProductProblem | FractionRectangleTilingProblem;

/** Exact positive rational; the original fraction form is retained. */
export type FractionScaleRational = Readonly<{
    numerator: number;
    denominator: number;
}>;

/**
 * Ability-neutral comparison of a positive reference quantity q with its
 * fractionally scaled value (a/b)q. Every rational component is a safe integer,
 * each denominator is positive, q > 0, a > 0, and b > 1. The scale factor keeps
 * its original a/b notation, including a = b for the equality case. `product`
 * equals (a/b)q exactly; rational equality uses cross-products, not floating
 * point. `relation` compares both a/b with one and `product` with q, so it is
 * greater iff a > b, less iff a < b, and equal iff a = b.
 *
 * `onePart` is q/b: b such parts reconstruct q and a reconstruct `product`.
 * `partDifferenceCount` is signed a - b, an exact witness for how the two
 * quantities differ in those equal parts. `wholeNumberAnalogy` records the
 * familiar enlargement 2q > q using the same reference q. This analogy-bearing
 * family supports the explanation view. Exact product and signed difference
 * remain canonical mathematics even when a projection does not evaluate them.
 * A view selects its own learner question, unknown placement, wording, and display.
 */
export type FractionScaleComparisonProblem = Readonly<{
    kind: 'fraction-scale-comparison';
    reference: FractionScaleRational;
    scaleFactor: FractionScaleRational;
    product: FractionScaleRational;
    relation: 'greater' | 'less' | 'equal';
    onePart: FractionScaleRational;
    partDifferenceCount: number;
    wholeNumberAnalogy: Readonly<{
        factor: 2;
        product: FractionScaleRational;
    }>;
}>;

/**
 * Equal-part scaling relation without an additional whole-number analogy.
 * It retains the original a/b factor, q/b part, exact product, signed a-b
 * difference and comparison from FractionScaleComparisonProblem. The comparison
 * task uses q, a, b, q/b and one, without requiring the exact product or difference.
 */
export type FractionScaleRelationProblem = Readonly<{
    kind: 'fraction-scale-relation';
    reference: FractionScaleRational;
    scaleFactor: FractionScaleRational;
    product: FractionScaleRational;
    relation: 'greater' | 'less' | 'equal';
    onePart: FractionScaleRational;
    partDifferenceCount: number;
}>;

export type FractionArithmeticOperation = 'addition' | 'subtraction';

export type LikeDenominatorFractionValue = {
    numerator: number;
    denominator: FractionParts;
};

export type MixedFractionValue = {
    whole: number;
    numerator: number;
    denominator: FractionParts;
};

export type FractionArithmeticCommon = {
    denominator: FractionParts;
    sharedWhole: 1;
};

export type FractionBinaryOperationProblem = FractionArithmeticCommon & {
    task: 'fraction-operation';
    operation: FractionArithmeticOperation;
    first: LikeDenominatorFractionValue;
    second: LikeDenominatorFractionValue;
    result: LikeDenominatorFractionValue;
};

export type FractionDecomposition = {
    terms: LikeDenominatorFractionValue[];
};

export type FractionDecompositionSource =
    | {kind: 'proper'; value: LikeDenominatorFractionValue}
    | {kind: 'mixed'; value: MixedFractionValue};

export type FractionDecompositionProblem = FractionArithmeticCommon & {
    task: 'decompose';
    operation: 'addition';
    source: FractionDecompositionSource;
    decompositions: [FractionDecomposition, FractionDecomposition];
};

export type MixedFractionOperationProblem = FractionArithmeticCommon & {
    task: 'mixed-operation';
    operation: FractionArithmeticOperation;
    first: MixedFractionValue;
    second: MixedFractionValue;
    result: MixedFractionValue;
};

/** One original fractional operand in an unlike-denominator operation. */
export type UnlikeFractionOperand = Readonly<{
    numerator: number;
    denominator: FractionParts;
}>;

/** Exact conversion of an original operand to the selected common denominator. */
export type UnlikeFractionConversion = Readonly<{
    factor: number;
    /** The original fractional numerator multiplied by factor. */
    fractionalNumeratorAtCommonDenominator: number;
    /** For mixed values, also includes whole * commonDenominator. */
    improperNumeratorAtCommonDenominator: number;
}>;

/** A normalized rational result; zero has denominator one. */
export type UnlikeFractionResult = Readonly<{
    numerator: number;
    denominator: number;
}>;

/** A normalized mixed result with 0 <= numerator < denominator. */
export type UnlikeMixedResult = Readonly<{
    whole: number;
    numerator: number;
    denominator: number;
}>;

/**
 * Exact same-whole addition or subtraction of operands with different
 * original denominators. `commonDenominator` is a positive multiple of both
 * originals and need not be their least common multiple. For each operand,
 * factor = commonDenominator / original.denominator; the fractional numerator
 * is original.numerator * factor, and the improper numerator is
 * (original.whole * original.denominator + original.numerator) * factor,
 * taking original.whole as zero for the fraction branch.
 *
 * The common-denominator result numerator is the sum or nonnegative
 * difference of the two converted improper numerators. `result` is the exact
 * reduced value: cross-products with `resultAtCommonDenominator` agree. The
 * mixed branch uses a proper reduced fractional part (denominator one when
 * that part is zero). `storyContext` identifies the measured whole, without
 * supplying a prompt, unknown, or answer prose. Canonical model samples use
 * at most 24 common-denominator parts per whole.
 */
export type UnlikeFractionArithmeticCommon = {
    operation: FractionArithmeticOperation;
    sharedWhole: 1;
    commonDenominator: number;
    firstConversion: UnlikeFractionConversion;
    secondConversion: UnlikeFractionConversion;
    resultAtCommonDenominator: Readonly<{
        numerator: number;
        denominator: number;
    }>;
};

export type UnlikeFractionOperationProblem = UnlikeFractionArithmeticCommon & {
    task: 'unlike-fraction-operation';
    first: UnlikeFractionOperand;
    second: UnlikeFractionOperand;
    result: UnlikeFractionResult;
    storyContext: 'route-length';
};

export type UnlikeMixedOperationProblem = UnlikeFractionArithmeticCommon & {
    task: 'unlike-mixed-operation';
    first: MixedFractionValue;
    second: MixedFractionValue;
    result: UnlikeMixedResult;
    storyContext: 'route-length';
};

export type FractionMultiplicationCommon = FractionArithmeticCommon & {
    operation: 'multiplication';
    wholeFactor: number;
    product: LikeDenominatorFractionValue;
};

export type UnitFractionMultipleProblem = FractionMultiplicationCommon & {
    task: 'unit-fraction-multiple';
    unitFraction: LikeDenominatorFractionValue;
};

export type WholeNumberFractionProductProblem = FractionMultiplicationCommon & {
    task: 'whole-number-fraction-product';
    fractionFactor: LikeDenominatorFractionValue;
};

export type TenthsHundredthsAdditionProblem = {
    task: 'tenths-hundredths-addition';
    operation: 'addition';
    denominator: 100;
    sharedWhole: 1;
    firstTenths: {numerator: number; denominator: 10};
    secondHundredths: {numerator: number; denominator: 100};
    convertedFirst: {numerator: number; denominator: 100};
    result: {numerator: number; denominator: 100};
    conversionFactor: 10;
};

export type DecimalNotationValue = {
    numerator: number;
    denominator: 10 | 100;
    wholeDigit: 0;
    tenthsDigit: number;
    hundredthsDigit: number | null;
    hundredthsNumerator: number;
};

export type DecimalNotationProblem = {
    task: 'decimal-notation';
    sharedWhole: 1;
    relation: 'equal';
    value: DecimalNotationValue;
};

export type DecimalComparisonOperand = {
    precision: 'tenths' | 'hundredths';
    wholeDigit: 0;
    tenthsDigit: number;
    hundredthsDigit: number | null;
    normalizedHundredths: number;
};

export type DecimalComparisonProblem = {
    task: 'compare-decimals';
    sharedWhole: 1;
    relation: 'greater' | 'equal' | 'less';
    left: DecimalComparisonOperand;
    right: DecimalComparisonOperand;
    firstDecidingPlace: 'tenths' | 'hundredths' | 'equal';
};

export type FractionArithmeticProblem =
    | FractionBinaryOperationProblem
    | FractionDecompositionProblem
    | MixedFractionOperationProblem
    | UnlikeFractionOperationProblem
    | UnlikeMixedOperationProblem
    | UnitFractionMultipleProblem
    | WholeNumberFractionProductProblem
    | TenthsHundredthsAdditionProblem;

export type FractionArithmeticExecutionProblem =
    | FractionBinaryOperationProblem
    | MixedFractionOperationProblem
    | UnlikeFractionOperationProblem
    | UnlikeMixedOperationProblem
    | WholeNumberFractionProductProblem
    | TenthsHundredthsAdditionProblem;

export type ShapePartitionProblem = {
    kind: 'partition';
    shape: FractionShape;
    parts: FractionParts;
};

export type ShapeUnitShareComparisonProblem = {
    kind: 'share-comparison';
    shape: FractionShape;
    leftParts: 4;
    relation: 'less';
    rightParts: 2;
};

export type ShapeFractionRegionProblem = {
    kind: 'selected-region';
    shape: FractionShape;
    parts: FractionParts;
    numerator: number;
};

export type ShapePatternToken = {
    shape: 'square' | 'triangle';
    orientation: 0 | 90 | 180 | 270;
};

export type ShapePatternTerm = {
    position: number;
    tokens: ShapePatternToken[];
};

type ShapePatternProblemBase = {
    /** Six consecutive positions, starting at one. */
    sequence: ShapePatternTerm[];
};

export type ShapePatternProblem = ShapePatternProblemBase & (
    | {
        patternKind: 'growth-parity';
        recurrence: {
            kind: 'add-square';
            /** An odd start keeps square-count parity aligned with position parity. */
            initialSquareCount: 1 | 3;
            squareCountIncrease: 1;
        };
        emergentFeature: {
            kind: 'position-count-parity';
        };
    }
    | {
        patternKind: 'rotation-axis';
        recurrence: {
            kind: 'quarter-turn-clockwise';
            /** Up or down gives a vertical axis at every odd position. */
            initialOrientation: 0 | 180;
            quarterTurnsPerTerm: 1;
        };
        emergentFeature: {
            kind: 'position-axis-parity';
        };
    }
);

export type SquareArrayDimension = 1 | 2 | 3 | 4 | 5;

export type SquareAreaUnitId =
    | 'square-unit'
    | 'square-centimeter'
    | 'square-meter'
    | 'square-inch'
    | 'square-foot';

export type EqualSquarePartitionProblem = {
    kind: 'equal-square-partition';
    rows: Exclude<SquareArrayDimension, 1>;
    columns: Exclude<SquareArrayDimension, 1>;
    partCount: number;
};

export type UnitSquareGridProblem = {
    kind: 'unit-square-grid';
    rows: SquareArrayDimension;
    columns: SquareArrayDimension;
    tileCount: number;
    unitId: SquareAreaUnitId;
};

export type RectangleAreaProblem = {
    kind: 'rectangle-area';
    length: number;
    width: number;
    area: number;
    unitId: SquareAreaUnitId;
};

export type DistributiveAreaDecompositionProblem = {
    kind: 'distributive';
    height: number;
    leftWidth: number;
    rightWidth: number;
    totalWidth: number;
    leftArea: number;
    rightArea: number;
    totalArea: number;
};

export type RectilinearAreaDecompositionProblem = {
    kind: 'rectilinear';
    leftWidth: number;
    rightWidth: number;
    totalHeight: number;
    bottomHeight: number;
    leftArea: number;
    rightArea: number;
    totalArea: number;
};

export type AreaDecompositionProblem =
    | DistributiveAreaDecompositionProblem
    | RectilinearAreaDecompositionProblem;

export type PolygonVertex = {
    x: number;
    y: number;
};

type GeometryPerimeterProblemBase = {
    shape: 'triangle' | 'quadrilateral' | 'pentagon' | 'hexagon';
    vertices: PolygonVertex[];
    sideLengths: number[];
    perimeter: number;
};

export type PolygonPerimeterProblem = GeometryPerimeterProblemBase;

type RectanglePerimeterFormulaBase = {
    shape: 'rectangle';
    length: number;
    width: number;
    perimeter: number;
};

export type RectanglePerimeterProblem = RectanglePerimeterFormulaBase;

export type GeometryPerimeterProblem =
    | PolygonPerimeterProblem
    | RectanglePerimeterProblem;

export type RectangleMeasures = {
    width: number;
    height: number;
    area: number;
    perimeter: number;
};

type AreaPerimeterRelationBase = {
    first: RectangleMeasures;
    second: RectangleMeasures;
};

export type AreaPerimeterRelationProblem = AreaPerimeterRelationBase & (
    | {
        relation: 'equal-perimeter';
    }
    | {
        relation: 'equal-area';
    }
);

export type PartitionPoint = {x: number; y: number};

export type PartitionBoundary =
    | {kind: 'segment'; start: PartitionPoint; end: PartitionPoint}
    | {
        kind: 'cubic';
        start: PartitionPoint;
        segments: {control1: PartitionPoint; control2: PartitionPoint; end: PartitionPoint}[];
    };

/** Two partitions of the same origin-centered whole, in mathematical rather than pixel coordinates. */
export type ShapePartitionEquivalenceProblem = {
    whole:
        | {shape: 'rectangle'; width: number; height: number}
        | {shape: 'circle'; radius: number};
    boundaries: [PartitionBoundary, PartitionBoundary];
};

export type AngleArcFraction =
    | {numerator: 1; denominator: 6}
    | {numerator: 1; denominator: 4}
    | {numerator: 1; denominator: 3}
    | {numerator: 1; denominator: 2};

type AngleRelationBase = {
    fullTurnDegrees: 360;
    angleDegrees: number;
};

export type AngleArcFractionProblem = AngleRelationBase & {
    kind: 'fractional-arc';
    arcFraction: AngleArcFraction;
};

export type AngleUnitPartitionProblem = AngleRelationBase & {
    kind: 'equal-angle-partition';
    parts: 360;
    angleDegrees: 1;
};

export type AngleUnitIterationProblem = AngleRelationBase & {
    kind: 'angle-iteration';
    unitDegrees: 1;
    count: number;
};

export type ProtractorAngleMeasure = 23 | 37 | 52 | 68 | 90 | 112 | 127 | 143 | 158;
export type SketchAngleMeasure = 30 | 45 | 60 | 75 | 90 | 105 | 120 | 135 | 150;

export type AngleMeasure = ProtractorAngleMeasure | SketchAngleMeasure;

export type AngleMeasurementProblem = {
    angleMeasure: AngleMeasure | import('./geometry-classification.ts').ClassifiedAngleMeasure;
};

export type TriangleSideAngleAttributesProblem = import('./geometry-classification.ts').TriangleSideAngleAttributesProblem;
export type QuadrilateralSideRelationsProblem = import('./geometry-classification.ts').QuadrilateralSideRelationsProblem;
export type SolidFamilyAttributesProblem = import('./geometry-classification.ts').SolidFamilyAttributesProblem;

export type AngleArithmeticProblem = {
    operation: 'addition' | 'subtraction';
    adjacentAngleMeasures: [number, number];
    wholeAngleMeasure: number;
};

export type GeometryPrimitiveKind =
    | 'point'
    | 'circle'
    | 'line'
    | 'line-segment'
    | 'ray'
    | 'right-angle'
    | 'acute-angle'
    | 'obtuse-angle'
    | 'perpendicular-lines'
    | 'parallel-lines';

export type GeometryPrimitiveCoordinate = {
    x: number;
    y: number;
};

export type GeometryPrimitivePoint = GeometryPrimitiveCoordinate & {
    id: string;
    label: string;
    labelPosition: GeometryPrimitiveCoordinate;
};

export type GeometryPrimitiveStroke = {
    id: string;
    start: GeometryPrimitiveCoordinate;
    end: GeometryPrimitiveCoordinate;
    arrowStart: boolean;
    arrowEnd: boolean;
};

export type GeometryPrimitiveMarker =
    | {
        kind: 'angle-arc';
        center: GeometryPrimitiveCoordinate;
        radius: number;
        startDegrees: number;
        endDegrees: number;
    }
    | {
        kind: 'right-angle';
        points: [
            GeometryPrimitiveCoordinate,
            GeometryPrimitiveCoordinate,
            GeometryPrimitiveCoordinate
        ];
    }
    | {
        kind: 'parallel';
        strokes: [
            [GeometryPrimitiveCoordinate, GeometryPrimitiveCoordinate],
            [GeometryPrimitiveCoordinate, GeometryPrimitiveCoordinate]
        ];
    };

export type GeometryPrimitiveScene = {
    points: GeometryPrimitivePoint[];
    strokes: GeometryPrimitiveStroke[];
    markers: GeometryPrimitiveMarker[];
};

export type GeometryPrimitiveCandidateId = 'A' | 'B' | 'C' | 'D';

export type GeometryPrimitiveCandidate = {
    id: GeometryPrimitiveCandidateId;
    kind: GeometryPrimitiveKind;
    scene: GeometryPrimitiveScene;
};

export type GeometryPrimitivesProblem = {
    primitiveKind: GeometryPrimitiveKind;
    position?: import('./line-position.ts').LinePosition;
    /** The five definition tasks name the defining points, lines or distances. */
    definition?:
        | {kind: 'angle'; vertex: string; first: string; second: string; radius: number}
        | {kind: 'circle'; center: string; point: string; radius: number}
        | {kind: 'perpendicular'; first: string; second: string; intersection: string}
        | {kind: 'parallel'; first: string; second: string; plane: string}
        | {kind: 'segment'; first: string; second: string; point: string};
};


/** Safe reduced integer components, positive denominator, canonical zero 0/1, and no negative zero. */
export type SignedRational = {numerator: number; denominator: number};
export type RationalSign = -1 | 0 | 1;

/** Complete exact uniform scale containing zero; symmetry belongs to each producer. */
export type SignedRationalAxis = {
    minimum: SignedRational;
    maximum: SignedRational;
    step: SignedRational;
    ticks: readonly SignedRational[];
    zeroIndex: number;
};

export type SignedRationalLocation = {
    value: SignedRational;
    tickIndex: number;
    sign: RationalSign;
    /** Supplied nonnegative absolute value, in the same canonical rational form. */
    magnitude: SignedRational;
};

/** An exact signed movement or distance between two marked positions on a uniform scale. */
export type RationalLineRelationProblem = Readonly<{
    kind: 'rational-line-relations';
    axis: SignedRationalAxis;
    start: SignedRationalLocation;
    end: SignedRationalLocation;
}> & (
    | Readonly<{relation: 'directed-sum'; displacement: SignedRational; magnitude: SignedRational}>
    | Readonly<{relation: 'subtract-as-inverse'; subtrahend: SignedRational; inverse: SignedRational}>
    | Readonly<{
        relation: 'distance';
        /** The signed differences are end minus start and start minus end respectively. */
        forwardDifference: SignedRational;
        reverseDifference: SignedRational;
        distance: SignedRational;
        context: Extract<SignedRationalContextMetadata, {kind: 'temperature' | 'elevation'}>;
    }>
);

export type SignedRationalContextMetadata =
    | {kind: 'temperature'; reference: 'celsius-zero'; unit: 'degrees-celsius'}
    | {kind: 'elevation'; reference: 'sea-level'; unit: 'meters'}
    | {kind: 'balance'; reference: 'settled-balance'; unit: 'dollars'}
    | {kind: 'charge'; reference: 'neutral-net-charge'; unit: 'coulombs'};

/** Quantity roles identify the operand and result units of a supplied, exact equation. */
export type RationalOperationContextProblem = Readonly<{kind: 'rational-operation-context'}> & (
    | Readonly<{
        operation: 'addition';
        context: Extract<SignedRationalContextMetadata, {kind: 'temperature' | 'elevation' | 'balance'}>;
        start: SignedRational;
        change: SignedRational;
        end: SignedRational;
    }>
    | Readonly<{
        operation: 'multiplication' | 'division';
        context: Extract<SignedRationalContextMetadata, {kind: 'temperature' | 'elevation'}>;
        /** The change is in context units and the rate is in context units per hour. */
        rate: SignedRational;
        elapsedHours: SignedRational;
        change: SignedRational;
    }>
);

/** Both factored equations cancel to zero. The known positive product fixes the other two signs. */
export type SignedDistributiveProductExample = Readonly<{
    first: SignedRational;
    second: SignedRational;
    firstOpposite: SignedRational;
    secondOpposite: SignedRational;
    positiveProduct: SignedRational;
    mixedProduct: SignedRational;
    doubleNegativeProduct: SignedRational;
}>;

export type SignedDistributiveProductProblem = Readonly<{
    kind: 'signed-distributive-products';
    unitExample: SignedDistributiveProductExample;
    rationalExample: SignedDistributiveProductExample;
}>;

export type SignedContextObservation = {
    id: string;
    value: SignedRational;
    /** Supplied nonnegative absolute value. */
    magnitude: SignedRational;
    sign: RationalSign;
};

/** The reference is semantic metadata; a zero observation is an actual value, not an absent record. */
export type SignedRationalContextProblem = {
    kind: 'signed-rational-contexts';
    context: SignedRationalContextMetadata;
    observations: readonly [SignedContextObservation, ...SignedContextObservation[]];
};

/** Symmetric 5..11-tick axis and complete negation, reflection and distance witnesses. */
export type RationalOppositeRelationProblem = {
    kind: 'rational-opposite-relations';
    axis: SignedRationalAxis;
    original: SignedRationalLocation;
    opposite: SignedRationalLocation;
    doubleOpposite: SignedRationalLocation;
    zeroFixedPoint: {
        value: SignedRational;
        opposite: SignedRational;
        tickIndex: number;
        oppositeTickIndex: number;
    };
    oppositePair: {
        negative: SignedRationalLocation;
        positive: SignedRationalLocation;
        commonMagnitude: SignedRational;
    };
    unequalSignedPair: {
        negative: SignedRationalLocation;
        positive: SignedRationalLocation;
        equalMagnitude: false;
    };
};

/** Exact display form; unreduced fractions and decimal trailing zeros retain their supplied spelling. */
export type SignedRationalNotation =
    | {kind: 'integer'; numeral: string}
    | {kind: 'fraction'; numerator: number; denominator: number}
    | {kind: 'decimal'; coefficient: number; scale: number; numeral: string};

export type FormattedSignedRationalLocation = SignedRationalLocation & {notation: SignedRationalNotation};
/** Complete uniform scale; zero may be an endpoint and x/y scales may differ. */
export type RationalCoordinateAxis = SignedRationalAxis & {
    tickNotations: readonly SignedRationalNotation[];
    stepNotation: SignedRationalNotation;
};
export type CoordinateLocationTag =
    | 'quadrant-I' | 'quadrant-II' | 'quadrant-III' | 'quadrant-IV'
    | 'x-axis' | 'y-axis' | 'origin';
export type RationalCoordinatePoint = {
    id: string;
    x: FormattedSignedRationalLocation;
    y: FormattedSignedRationalLocation;
    locationTag: CoordinateLocationTag;
};
export type RationalCoordinateAxes = {x: RationalCoordinateAxis; y: RationalCoordinateAxis};

export type CoordinatePointsProblem = {
    kind: 'coordinate-points';
    axes: RationalCoordinateAxes;
    points: readonly [RationalCoordinatePoint, ...RationalCoordinatePoint[]];
};

/** Each step links exact points and preserves distance to its supplied perpendicular foot. */
export type CoordinateReflectionStep = {
    axis: 'x' | 'y';
    before: RationalCoordinatePoint;
    after: RationalCoordinatePoint;
    unchanged: {component: 'x' | 'y'; value: SignedRational};
    negated: {
        component: 'x' | 'y';
        before: SignedRational;
        after: SignedRational;
        valueChanged: boolean;
    };
    mirror: {
        foot: RationalCoordinatePoint;
        beforeDistance: SignedRational;
        afterDistance: SignedRational;
    };
};
/** Steps connect in order; coherent repeated-axis involutions are valid members as well. */
export type CoordinateReflectionRelationProblem = {
    kind: 'coordinate-reflection-relations';
    axes: RationalCoordinateAxes;
    original: RationalCoordinatePoint;
    steps: readonly [CoordinateReflectionStep] | readonly [CoordinateReflectionStep, CoordinateReflectionStep];
};

/** Complete exact scale with at least three ticks and one located value, retaining supplied notation. */
export type RationalNumberlineValuesProblem = {
    kind: 'rational-numberline-values';
    axis: RationalCoordinateAxis;
    /** Value equals the supplied axis tick; sign, magnitude and notation agree exactly. */
    point: FormattedSignedRationalLocation;
};

export type StrictRationalOrder = 'less' | 'greater';
export type RationalMagnitudeOrder = StrictRationalOrder | 'equal';
export type OrderedSignedContextMetadata = Extract<SignedRationalContextMetadata,
    {kind: 'temperature' | 'elevation' | 'balance'}>;

/** Complete increasing scale containing zero; distinct first/second values retain their nominal roles. */
export type RationalOrderRelationProblem = {
    kind: 'rational-order-relations';
    axis: SignedRationalAxis;
    first: SignedRationalLocation;
    second: SignedRationalLocation;
    relation: StrictRationalOrder;
};

/** One datum and unit, distinct observation IDs, and strictly unequal canonical signed values. */
export type RationalOrderContextProblem = {
    kind: 'rational-order-contexts';
    context: OrderedSignedContextMetadata;
    first: SignedContextObservation;
    second: SignedContextObservation;
    relation: StrictRationalOrder;
};

/** The zero-to-point segment has exact length point.magnitude, including the zero-length case. */
export type RationalMagnitudeRelationProblem = {
    kind: 'rational-magnitude-relations';
    axis: SignedRationalAxis;
    point: SignedRationalLocation;
    distance: {
        /** Exactly axis.zeroIndex. */
        fromTickIndex: number;
        /** Exactly point.tickIndex. */
        toTickIndex: number;
        /** Canonical nonnegative absolute value of point.value. */
        length: SignedRational;
    };
};

/** Signed inputs are unequal; distinct opposites can have equal magnitudes. */
export type RationalMagnitudeContextProblem = {
    kind: 'rational-magnitude-contexts';
    context: OrderedSignedContextMetadata;
    first: SignedContextObservation;
    second: SignedContextObservation;
    signedRelation: StrictRationalOrder;
    magnitudeRelation: RationalMagnitudeOrder;
};

export type CoordinateMetricContext = {
    kind: 'survey-map';
    reference: 'survey-origin';
    lengthUnit: 'meters';
    positiveX: 'east';
    positiveY: 'north';
    /** Exactly one semantic role per referenced point; no instructions or answer prose. */
    landmarks: readonly {pointId: string; role: 'entrance' | 'bench' | 'fountain' | 'tree' | 'corner'}[];
};

/** Axis names identify the VARYING coordinate. Endpoints may coincide only outside polygon edges. */
export type CoordinateAlignedSeparation = {
    fromId: string;
    toId: string;
    varyingAxis: 'x' | 'y';
    fixedCoordinate: SignedRational;
    fromCoordinate: SignedRational;
    toCoordinate: SignedRational;
    direction: 'increasing' | 'decreasing' | 'stationary';
    lower: SignedRational;
    upper: SignedRational;
    /** Always upper-lower, not an oriented negative travel amount. */
    orderedDifference: SignedRational;
    distance: SignedRational;
};

/**
 * Operands are the two varying endpoint values, in an explicitly supplied order.
 * difference=minuend-subtrahend; magnitude=abs(difference)=separation.distance.
 * Travel from/to roles remain separate. Nonnegative variants use upper-lower,
 * including when travel runs left/down, so no negative auxiliary value is emitted.
 * This exact relation needs no second axis or constructed magnitude-line model.
 */
export type CoordinateAbsoluteDifference = {
    minuend: SignedRational;
    subtrahend: SignedRational;
    difference: SignedRational;
    magnitude: SignedRational;
};

export type CoordinateAxisDistanceProblem = {
    kind: 'coordinate-axis-distance';
    axes: RationalCoordinateAxes;
    first: RationalCoordinatePoint;
    second: RationalCoordinatePoint;
    separation: CoordinateAlignedSeparation;
    absoluteDifference: CoordinateAbsoluteDifference;
    context: CoordinateMetricContext;
};

export type CoordinateRouteLeg = CoordinateAlignedSeparation;

export type CoordinateRouteProblem = {
    kind: 'coordinate-problems';
    axes: RationalCoordinateAxes;
    landmarks: readonly [RationalCoordinatePoint, RationalCoordinatePoint, ...RationalCoordinatePoint[]];
    /** A prescribed rectilinear route through known landmark IDs; repeated visits are permitted. */
    path: readonly [string, string, ...string[]];
    legs: readonly [CoordinateRouteLeg, ...CoordinateRouteLeg[]];
    /** Starts at0; entry k is the sum of the first k leg lengths; length=legs.length+1. */
    cumulativeLengths: readonly [SignedRational, ...SignedRational[]];
    totalLength: SignedRational;
    context: CoordinateMetricContext;
};

export type CoordinatePolygonEdge = {fromId: string; toId: string};
export type CoordinatePolygonSideRelation = {
    edgeIndex: number;
    separation: CoordinateAlignedSeparation;
};

/** An explicit upper-minus-lower calculation for one actual coordinate-aligned boundary edge. */
export type CoordinatePolygonSideDistanceEquation = {
    edgeIndex: number;
    minuend: SignedRational;
    subtrahend: SignedRational;
    difference: SignedRational;
};

/**
 * Vertices and cyclic edges supply complete exact geometry. Pure exact predicates
 * validate noncollinearity and a simple boundary, including segment touch/overlap;
 * no extra index-pair list, computed area/perimeter or signed cross-products are emitted.
 */
export type CoordinatePolygonProblem = {
    kind: 'coordinate-polygons';
    axes: RationalCoordinateAxes;
    /** Unique IDs AND positions, noncollinear simple boundary in this complete cyclic order. */
    vertices: readonly [RationalCoordinatePoint, RationalCoordinatePoint, RationalCoordinatePoint, ...RationalCoordinatePoint[]];
    /** Exactly consecutive vertex pairs, including final-to-first closure. */
    edges: readonly [CoordinatePolygonEdge, CoordinatePolygonEdge, CoordinatePolygonEdge, ...CoordinatePolygonEdge[]];
    /** Complete list of horizontal/vertical edge relations, in boundary order, never a diagonal. */
    alignedSides: readonly [CoordinatePolygonSideRelation, ...CoordinatePolygonSideRelation[]];
    /** Optional selected mathematical evidence as a required array: unique aligned edge indices in boundary order. */
    sideDistanceEquations: readonly CoordinatePolygonSideDistanceEquation[];
    context: CoordinateMetricContext;
};

/** Exact reduced rational with a positive denominator; ratio quantities are nonnegative. */
export type RatioRational = {numerator: number; denominator: number};

export type RatioQuantity = {name: string; unit: string; value: RatioRational};

/** One batch is split by a part-to-part ratio. Its exact amounts are then scaled together. */
export type MultistepRatioProblem = Readonly<{
    kind: 'multistep-ratio';
    unit: 'cups' | 'liters';
    firstBatchTotal: RatioRational;
    firstBatchUnitPart: RatioRational;
    secondBatchScale: RatioRational;
    ingredients: readonly [
        Readonly<{name: string; parts: number; firstBatchAmount: RatioRational; secondBatchAmount: RatioRational}>,
        Readonly<{name: string; parts: number; firstBatchAmount: RatioRational; secondBatchAmount: RatioRational}>
    ];
}>;

/** One exact proportional step, with its reference amount and equivalent rate per hundred. */
export type MultistepPercentRelation = Readonly<{
    base: RatioRational;
    factor: RatioRational;
    percent: RatioRational;
    amount: RatioRational;
}>;

export type LinkedPercentAdjustment = Readonly<{
    rate: MultistepPercentRelation;
    operation: 'increase' | 'decrease' | 'retain';
    result: RatioRational;
}>;

export type MultistepPercentProblem =
    | Readonly<{
        kind: 'linked-percent-adjustments';
        context: 'markdown-tax' | 'markup-discount' | 'gratuity-fee' | 'commission-fee';
        first: LinkedPercentAdjustment;
        /** The second step uses the result of the first as its base. */
        second: LinkedPercentAdjustment;
    }>
    | Readonly<{
        kind: 'simple-interest';
        /** The principal remains the reference amount for each year. */
        annual: MultistepPercentRelation;
        years: number;
        totalInterest: RatioRational;
        finalBalance: RatioRational;
    }>
    | Readonly<{
        kind: 'percent-change' | 'percent-error';
        /** The base is the original or accepted value. The amount is the absolute gap. */
        rate: MultistepPercentRelation;
        observed: RatioRational;
        comparison: 'above' | 'below';
        unit: 'dollars' | 'meters';
    }>;

/** Ordered quantities retain the antecedent/consequent meanings independently of a task. */
export type RatioRelationProblem = {
    kind: 'ratio-relation';
    antecedent: RatioQuantity;
    consequent: RatioQuantity;
};

/** Unit rate and a scaled equivalent pair are exact witnesses, never selected unknowns. */
export type UnitRateRelationProblem = {
    kind: 'unit-rate';
    context: 'price' | 'speed' | 'length' | 'area';
    antecedent: RatioQuantity;
    consequent: RatioQuantity;
    unitRate: RatioRational;
    scaleFactor: RatioRational;
    scaled: {antecedent: RatioRational; consequent: RatioRational};
};

/** Positive whole-number pairs share one ratio; all graph bounds include every row. */
export type RatioTableProblem = {
    kind: 'ratio-table';
    quantities: [{name: string; unit: string}, {name: string; unit: string}];
    base: [number, number];
    rows: {antecedent: number; consequent: number; scale: number}[];
    coordinateScale: {xStep: number; yStep: number; xMax: number; yMax: number};
};

/** The final rows share a consequent, so antecedents witness the ordered ratio comparison. */
export type RatioTableComparisonProblem = {
    kind: 'ratio-table-comparison';
    left: RatioTableProblem;
    right: RatioTableProblem;
    relation: 'less' | 'equal' | 'greater';
    normalized: {consequent: number; leftAntecedent: number; rightAntecedent: number};
};

/** Positive percentages give a unique inverse; part = whole times the exact per-hundred factor. */
export type PercentQuantityProblem = {
    kind: 'percent-quantity';
    percent: number;
    perHundred: {numerator: number; denominator: 100};
    scaleFactor: RatioRational;
    whole: RatioRational;
    part: RatioRational;
};

export type MeasurementRatioUnit = {
    id: string;
    name: string;
    symbol: string;
} & (
    | {system: 'metric' | 'customary' | 'time'; dimension: 'length' | 'mass' | 'volume' | 'time'}
    | {system: 'angular'; dimension: 'angle'}
);

/**
 * Both equalities denote the same physical quantity in the two named units.
 * quantityEquality = unitEquality times scaleFactor on each side;
 * forwardFactor = unitEquality.second / unitEquality.first, with reciprocal reverseFactor.
 * The ordered pair has no selected conversion direction or requested unknown.
 */
export type MeasurementRatioRelationProblem = {
    kind: 'measurement-ratio-relation';
    units: {first: MeasurementRatioUnit; second: MeasurementRatioUnit};
    unitEquality: {first: RatioRational; second: RatioRational};
    quantityEquality: {first: RatioRational; second: RatioRational};
    scaleFactor: RatioRational;
    forwardFactor: RatioRational;
    reverseFactor: RatioRational;
};

export type DimensionUnitSymbol = 'm' | 's' | 'kg';
export type DimensionUnitPowers = Record<DimensionUnitSymbol, number>;
export type PhysicalDimensionPowers = Record<'length' | 'time' | 'mass', number>;
export type DimensionedRational = {
    value: RatioRational;
    units: DimensionUnitPowers;
    dimensions: PhysicalDimensionPowers;
};

/**
 * Exact positive values and coherent SI base-unit exponents obey the stated operation.
 * Raw factor lists expand the product (or reciprocal of the right divisor); cancellation
 * pairs index equal symbols on opposite sides, each index at most once. Uncancelled
 * factors give the result's normalized unit and physical-dimension powers.
 */
export type UnitDimensionRelationProblem = {
    kind: 'unit-dimension-relation';
    operation: 'multiplication' | 'division';
    left: DimensionedRational;
    right: DimensionedRational;
    result: DimensionedRational;
    unitFactors: {numerator: DimensionUnitSymbol[]; denominator: DimensionUnitSymbol[]};
    cancellations: {numeratorIndex: number; denominatorIndex: number}[];
};

export type ExactNumericValue = Readonly<SignedRational>;
export type ExactNumericNotation = Readonly<SignedRationalNotation>;

export type DefinedIntegerQuotient = Readonly<{dividend: number; divisor: number; value: SignedRational}>;

/** Preserve integer operands and their written signs even when the exact result normalizes a negative denominator. */
export type IntegerQuotientRelationProblem = Readonly<{kind: 'integer-quotient-relations'}> & (
    | Readonly<{
        relation: 'quotient-domain';
        integer: DefinedIntegerQuotient;
        noninteger: DefinedIntegerQuotient;
        zeroDividend: DefinedIntegerQuotient;
        zeroDivisor: Readonly<{dividend: number; divisor: 0}>;
    }>
    | Readonly<{
        relation: 'relocate-sign';
        dividend: number;
        divisor: number;
        positiveQuotient: SignedRational;
        negativeQuotient: SignedRational;
    }>
);

/** Numeric-only immutable syntax; genuine grouping retains its own occurrence identity. */
export type ExactNumericalExpressionNode =
    | Readonly<{id: string; kind: 'number'; value: ExactNumericValue; notation: ExactNumericNotation}>
    | Readonly<{id: string; kind: 'binary'; operation: ArithmeticOperation;
        left: ExactNumericalExpressionNode; right: ExactNumericalExpressionNode}>
    | Readonly<{id: string; kind: 'group'; expression: ExactNumericalExpressionNode}>
    | Readonly<{id: string; kind: 'negation'; operand: ExactNumericalExpressionNode}>
    | Readonly<{id: string; kind: 'power'; base: ExactNumericalExpressionNode; exponent: number}>;

/** One exact value per original occurrence, including literals and explicit groups. */
export type ExactNumericNodeValue = Readonly<{nodeId: string; value: ExactNumericValue}>;

export type ExactPowerFact = Readonly<{
    nodeId: string;
    baseValue: ExactNumericValue;
    exponent: number;
    result: ExactNumericValue;
}> & (
    | Readonly<{kind: 'zero-exponent'; nonzeroBase: true}>
    | Readonly<{kind: 'positive-exponent';
        factors: readonly [ExactNumericValue, ...ExactNumericValue[]];
        /** Exponent n supplies n factors and n-1 successive multiplication results. */
        cumulativeProducts: readonly ExactNumericValue[]}>
);

export type ExactNumericPath = readonly ('left' | 'right' | 'expression' | 'operand' | 'base')[];
export type ExactNumericReductionEvidence =
    | Readonly<{kind: 'binary'; operation: ArithmeticOperation;
        operands: readonly [ExactNumericValue, ExactNumericValue]; result: ExactNumericValue}>
    | Readonly<{kind: 'power'; baseValue: ExactNumericValue; exponent: number; result: ExactNumericValue}>
    | Readonly<{kind: 'negation'; operand: ExactNumericValue; result: ExactNumericValue}>
    | Readonly<{kind: 'group'; enclosedValue: ExactNumericValue; result: ExactNumericValue}>;

/**
 * The path resolves in the preceding snapshot (original syntax for step zero). Only the
 * next conventional written redex is replaced by a same-ID exact number. Other syntax
 * and retained notation stay unchanged; the final snapshot is the original root's literal.
 */
export type ExactNumericReduction = Readonly<{
    targetNodeId: string;
    path: ExactNumericPath;
    evidence: ExactNumericReductionEvidence;
    after: ExactNumericalExpressionNode;
}>;

/** Real competing/binding operations and their exact conventional reduction indices. */
export type ExactNumericPrecedenceWitness = Readonly<{
    higherPriorityNodeId: string;
    lowerPriorityNodeId: string;
    higherPriorityStep: number;
    lowerPriorityStep: number;
    reason: 'inner-group-before-outer-operation' | 'power-before-product-or-sum'
        | 'product-before-sum' | 'equal-priority-left-to-right';
}>;

/**
 * A finite acyclic, uniquely identified numeric tree with at least one power. Safe reduced
 * exact values, complete power facts and every original nonliteral's immutable reduction
 * prove the result. Exponents are nonnegative integers; 0^0 and zero divisors are invalid.
 * Syntax must preserve written binding: compound power bases, binary operands of unary negation
 * and binary children whose association needs parentheses have explicit groups. Negating a
 * power directly is valid because powers bind first. Atomic negative or
 * fractional power-base parentheses are formatting and add no artificial group step.
 */
export type NumericalPowerExpressionProblem = Readonly<{
    kind: 'numerical-power-expression';
    expression: ExactNumericalExpressionNode;
    nodeValues: readonly [ExactNumericNodeValue, ...ExactNumericNodeValue[]];
    powerFacts: readonly [ExactPowerFact, ...ExactPowerFact[]];
    reductions: readonly [ExactNumericReduction, ...ExactNumericReduction[]];
    finalValue: ExactNumericValue;
    precedenceWitness: ExactNumericPrecedenceWitness | null;
}>;

/** A literal power as written mathematics, without its value or an evaluation trace. */
export type NumericalPowerExpressionSyntaxProblem = Readonly<{
    kind: 'numerical-power-expression-syntax';
    expression: Readonly<{id: string; kind: 'power';
        base: Extract<ExactNumericalExpressionNode, {kind: 'number'}>; exponent: number}>;
}>;

/**
 * Builder policy constrains all exact numeric values, exponents and intermediates. The
 * absolute-value bound is not a separate numerator/denominator or decimal-storage cap.
 */
export type ExactNumericExpressionConstraints = Readonly<{
    domain: 'rational' | 'nonnegative-rational' | 'integer' | 'nonnegative-integer';
    maximumAbsoluteValue: ExactNumericValue;
    maximumNodes: number;
    maximumDepth: number;
    maximumExponent: number;
}>;

/** General numeric calculation component; literal-only and unpowered instances are valid. */
export type ExactNumericCalculation = Readonly<{
    expression: ExactNumericalExpressionNode;
    nodeValues: readonly [ExactNumericNodeValue, ...ExactNumericNodeValue[]];
    powerFacts: readonly ExactPowerFact[];
    reductions: readonly ExactNumericReduction[];
    finalValue: ExactNumericValue;
    precedenceWitness: ExactNumericPrecedenceWitness | null;
}>;

export type RationalPropertyTransformation = 'commutative' | 'associative' | 'distributive' | 'add-opposite' | 'multiply-reciprocal';

/** An original expression and exact, equivalent rewrites, followed by a separate adjustment when needed. */
export type RationalPropertyRelationProblem = Readonly<{
    kind: 'rational-property-relations';
    original: ExactNumericCalculation;
    rewrites: readonly [Readonly<{reason: RationalPropertyTransformation; calculation: ExactNumericCalculation}>,
        ...Readonly<{reason: RationalPropertyTransformation; calculation: ExactNumericCalculation}>[]];
    inverse?: Readonly<{operation: 'addition' | 'multiplication'; operand: ExactNumericValue; value: ExactNumericValue}>;
    continuation?: Readonly<{
        adjustment: Extract<ExactNumericalExpressionNode, {kind: 'number'}>;
        result: ExactNumericValue;
    }>;
}>;

export type ExactNumericLiteral = Extract<ExactNumericalExpressionNode, {kind: 'number'}>;

type RationalCalculationBase = Readonly<{
    kind: 'rational-problem-calculations';
    calculation: ExactNumericCalculation;
}>;

export type RationalResultReviewEvidence = Readonly<{
    proposed: ExactNumericValue;
    reference: ExactNumericValue;
    requiredRelation: 'at-or-below';
    comparison: -1 | 1;
    correctProposal: boolean;
    magnitudes: readonly [ExactNumericValue, ExactNumericValue];
    distance: ExactNumericValue;
}>;

export type RationalBinaryCalculationProblem = RationalCalculationBase & Readonly<{
        profile: 'binary';
        operands: readonly [ExactNumericLiteral, ExactNumericLiteral];
        layout: 'infix' | 'stacked-fraction';
        context: Extract<SignedRationalContextMetadata, {kind: 'temperature' | 'elevation'}>;
        resultReview?: RationalResultReviewEvidence;
}> & (
    | Readonly<{operation: 'division'; reciprocal: ExactNumericLiteral}>
    | Readonly<{operation: Exclude<ArithmeticOperation, 'division'>}>
);

export type RationalFormCalculationProblem = RationalCalculationBase & Readonly<{
        profile: 'form';
        conversion: Readonly<{kind: 'decimal' | 'percentage'; original: ExactNumericLiteral}>;
        factor: ExactNumericLiteral;
        reference: ExactNumericLiteral;
        adjustment: ExactNumericLiteral;
}>;

export type RationalLineCalculationProblem = RationalCalculationBase & Readonly<{
        profile: 'tool';
        axis: SignedRationalAxis;
        positions: readonly [SignedRationalLocation, SignedRationalLocation, SignedRationalLocation];
        displacements: readonly [ExactNumericLiteral, ExactNumericLiteral];
}>;

export type RationalCalculatorCalculationProblem = RationalCalculationBase & Readonly<{
    profile: 'calculator-tool';
    positions: readonly [ExactNumericValue, ExactNumericValue, ExactNumericValue, ExactNumericValue];
    displacements: readonly [ExactNumericLiteral, ExactNumericLiteral, ExactNumericLiteral];
}>;

export type RationalToolCalculationProblem = RationalLineCalculationProblem | RationalCalculatorCalculationProblem;

export type RationalEstimateCalculationProblem = RationalCalculationBase & Readonly<{
        profile: 'estimate';
        /** Tenths bounds evaluated across the same two operations as the exact calculation. */
        lower: ExactNumericCalculation;
        upper: ExactNumericCalculation;
        proposed: ExactNumericLiteral;
}>;

export type RationalProblemCalculationProblem = RationalBinaryCalculationProblem | RationalFormCalculationProblem
    | RationalToolCalculationProblem | RationalEstimateCalculationProblem;

export type AnswerReasonablenessProblem = ArithmeticEstimationProblem | RationalEstimateCalculationProblem;

export type AlgebraicScalar = ExactNumericValue;
export type AlgebraicNotation = ExactNumericNotation;

/**
 * Separate recursive symbolic superset; every numeric calculation tree is structurally
 * assignable, while the numeric-only recursive union remains unchanged.
 * Unique nonempty ids within each tree; no cycles, sparse children or -0.
 * A variable refers to a declaration, not an arbitrary string expression.
 */
export type ExactSymbolicExpressionNode =
    | Extract<ExactNumericalExpressionNode, {kind: 'number'}>
    | Readonly<{id: string; kind: 'variable'; symbolId: string}>
    | Readonly<{id: string; kind: 'binary'; operation: ArithmeticOperation;
        left: ExactSymbolicExpressionNode; right: ExactSymbolicExpressionNode}>
    | Readonly<{id: string; kind: 'group'; expression: ExactSymbolicExpressionNode}>
    | Readonly<{id: string; kind: 'negation'; operand: ExactSymbolicExpressionNode}>
    | Readonly<{id: string; kind: 'power'; base: ExactSymbolicExpressionNode; exponent: number}>;

export type AlgebraicDomainBound = Readonly<{value: AlgebraicScalar; inclusive: boolean}>;
export type ContextualExpressionPartProblem = import('./contextual-algebra-expression-problems.ts').ContextualExpressionPartProblem;
/** The domain means ALL its admitted values, not merely the supplied assignment. */
export type AlgebraicVariableDomain = Readonly<{
    kind: 'rational' | 'integer';
    lower: AlgebraicDomainBound | null;
    upper: AlgebraicDomainBound | null;
    excludedValues: readonly AlgebraicScalar[];
}>;
export type AlgebraicSymbolDeclaration = Readonly<{
    symbolId: string;
    /** Unambiguous identifier: a Unicode letter followed by letters, digits or underscores. */
    symbol: string;
    domain: AlgebraicVariableDomain;
}>;
/** Original expression node references retain division / exponent-zero domains. */
export type AlgebraicDomainRestriction = Readonly<{
    kind: 'nonzero-expression';
    expressionNodeId: string;
    reason: 'division-denominator' | 'zero-exponent-base';
}>;
export type AlgebraicBinding = Readonly<{
    symbolId: string;
    value: AlgebraicScalar;
    notation: AlgebraicNotation;
    /** EXACT complete set of original variable occurrences replaced by this binding. */
    occurrenceNodeIds: readonly [string, ...string[]];
}>;

/**
 * Every declared symbol is used, has exactly one admissible binding, and every
 * occurrence is replaced consistently. Number/operator/group ids and original
 * literal spelling are unchanged; variable nodes become same-id number leaves
 * with the binding's supplied notation. No symbolic nonliteral has a value field.
 * Empty powerFacts are valid here, unlike the power-required problem.
 * nodeValues covers EVERY substituted original node. Reduction snapshots follow
 * the numeric engine's true written-precedence procedure and exact same-id replacement.
 */
export type AlgebraicSubstitution = Readonly<{
    bindings: readonly [AlgebraicBinding, ...AlgebraicBinding[]];
    substitutedExpression: ExactNumericalExpressionNode;
    nodeValues: readonly [ExactNumericNodeValue, ...ExactNumericNodeValue[]];
    powerFacts: readonly ExactPowerFact[];
    reductions: readonly ExactNumericReduction[];
    finalValue: AlgebraicScalar;
    finalNotation: AlgebraicNotation;
    precedenceWitness: ExactNumericPrecedenceWitness | null;
}>;

/**
 * This names a MATHEMATICAL instance of the same parameterization relation:
 * either original symbolic syntax or its fully substituted numeric syntax.
 * Numeric structural targets therefore show a genuine ArithmeticExpression;
 * symbolic structural targets show a genuine AlgebraicExpression.
 */
export type AlgebraicStructuralExpression =
    | Readonly<{kind: 'symbolic'; expression: ExactSymbolicExpressionNode}>
    | Readonly<{kind: 'numeric'; expression: ExactNumericalExpressionNode}>;

/** All refs in structural/group facts are scoped to structuralExpression. */
export type AlgebraicComponentRef = Readonly<{nodeId: string}>;
/**
 * sourceNodeId is the unsigned source subtree; polarity includes every enclosing
 * subtraction/negation at the stated additive level. signedExpression supplies
 * the COMPLETE component, not positive 3y mislabeled as the term -3y.
 * A derived enclosing negation has a fresh id; surviving subtree ids are retained.
 */
export type SignedAlgebraicTerm = Readonly<{
    sourceNodeId: string;
    polarity: 1 | -1;
    signedExpression: ExactSymbolicExpressionNode;
}>;

export type AlgebraicStructuralRelation =
    | Readonly<{kind: 'additive-components'; levelNodeId: string;
        terms: readonly [SignedAlgebraicTerm, SignedAlgebraicTerm, ...SignedAlgebraicTerm[]]}>
    | Readonly<{kind: 'multiplicative-components'; productNodeId: string;
        factors: readonly [AlgebraicComponentRef, AlgebraicComponentRef, ...AlgebraicComponentRef[]]}>
    | Readonly<{kind: 'coefficient'; additiveLevelNodeId: string; term: SignedAlgebraicTerm;
        coefficient: AlgebraicScalar; coefficientNotation: AlgebraicNotation;
        /** The designated nonconstant variable part, including its grouping. */
        variablePart: ExactSymbolicExpressionNode;
        /** Variable-free factor values; coefficient = term.polarity * their product (empty product 1). */
        constantFactors: readonly AlgebraicScalar[];
        variableSymbolIds: readonly [string, ...string[]]}>
    | Readonly<{kind: 'sum'; operationNodeId: string;
        addends: readonly [AlgebraicComponentRef, AlgebraicComponentRef]}>
    | Readonly<{kind: 'product'; operationNodeId: string;
        factors: readonly [AlgebraicComponentRef, AlgebraicComponentRef]}>
    | Readonly<{kind: 'quotient'; operationNodeId: string;
        numerator: AlgebraicComponentRef; denominator: AlgebraicComponentRef}>;

/**
 * The actual group node is a complete operand in the referenced enclosing node.
 * Group selection is mathematical incidence, not a requested highlight/unknown.
 * A source group id, inner id and operand position are all supplied; the view
 * need only format/highlight them and choose its fixed interpretation response.
 */
export type AlgebraicGroupedOperand = Readonly<{
    groupNodeId: string;
    innerNodeId: string;
    parentNodeId: string;
    enclosingOperation: ArithmeticOperation | 'negation' | 'power';
    position: 'left' | 'right' | 'operand' | 'base';
}>;

export type AlgebraicUnit = Readonly<{
    /** Subject distinguishes, for example, tickets from containers. */
    subject: 'number' | 'money' | 'time' | 'item' | 'length' | 'area' | 'volume';
    /** Coherent atomic unit identity, optionally square/cubic or '<unit> per <unit>'; no implicit conversions. */
    name: string;
    dimensions: Readonly<{currency: number; time: number; count: number; length: number}>;
}>;
export type AlgebraicQuantity = Readonly<{
    quantityId: string;
    meaning: 'fixed-charge' | 'rate' | 'duration' | 'group-count' | 'amount-per-group'
        | 'initial-amount' | 'added-amount' | 'removed-amount' | 'remaining-amount'
        | 'total-amount' | 'share-count' | 'amount-per-share' | 'length' | 'width'
        | 'edge' | 'area' | 'volume' | 'input-number' | 'output-number';
    unit: AlgebraicUnit;
    /** Exact mathematical quantity definition, never a ready-written story/prompt. */
    expression: ExactSymbolicExpressionNode;
}>;

/** Semantic quantitative relationships; no operation words or prose instructions. */
export type AlgebraicQuantityRelation =
    | Readonly<{kind: 'fixed-and-proportional'; resultId: string; fixedId: string; rateId: string; inputId: string}>
    | Readonly<{kind: 'equal-groups'; resultId: string; groupCountId: string; amountPerGroupId: string}>
    | Readonly<{kind: 'combined-amounts'; resultId: string; firstId: string; secondId: string}>
    | Readonly<{kind: 'remaining-amount'; resultId: string; initialId: string; removedId: string}>
    | Readonly<{kind: 'equal-sharing'; resultId: string; totalId: string; shareCountId: string}>
    | Readonly<{kind: 'rectangular-measure'; resultId: string; lengthId: string; widthId: string}>
    | Readonly<{kind: 'cubical-measure'; resultId: string; edgeId: string; measure: 'volume' | 'surface-area'}>;

/**
 * parameter-description supports ordinary operation-phrase/formula members with
 * mathematical input numbers; it is NOT automatically an AlgebraicModeling claim.
 * quantitative-system supplies the object/quantity relationships needed by true
 * modeling members. Its graph is connected to the SAME main expression, has no
 * cycles, uses every quantity, and respects exact dimensions/count domains.
 * Admitted quantitative graphs use constant/symbol atoms as primitive inputs and exact
 * typed operation definitions for derived quantities. Whole-domain interval/sign
 * propagation proves physical quantities nonnegative, counts integral and share-counts
 * positive. Remaining amounts require lower(initial) >= upper(removed); correlated
 * cases requiring a different positivity proof are outside this constructive family.
 * Count-valued sharing requires integrality by construction, not one sampled quotient.
 * outputQuantityId's expression equals the main symbolic syntax. Output units
 * and symbol-to-quantity meanings are canonical context, never a requested answer.
 */
export type AlgebraicExpressionContext =
    | Readonly<{kind: 'parameter-description';
        parameters: readonly [Readonly<{symbolId: string; meaning: 'number'}>, ...Readonly<{symbolId: string; meaning: 'number'}>[]];
        resultMeaning: 'number'}>
    | Readonly<{kind: 'quantitative-system'; setting: 'purchase' | 'production' | 'sharing' | 'measurement';
        quantities: readonly [AlgebraicQuantity, ...AlgebraicQuantity[]];
        relations: readonly [AlgebraicQuantityRelation, ...AlgebraicQuantityRelation[]];
        outputQuantityId: string;
        variableQuantities: readonly [Readonly<{symbolId: string; quantityId: string}>, ...Readonly<{symbolId: string; quantityId: string}>[]]}>
;

/**
 * COMPLETE UNIFORM PAYLOAD: all six leaves accept every coherent member.
 * One symbolic expression + one assignment + its exact numeric instance, not
 * six independent task objects. Unclaimed linked facts may be hidden; every
 * EMITTED mathematical claim must remain evidenced in either mode.
 *
 * Original syntax contains a genuine numeric literal or literal power exponent, so
 * numeral projections retain evidence even when assignments are hidden. Modeling
 * contexts expose meaningful numeric quantities, relations or domain bounds.
 * At least one complete structural relation and grouped-operand incidence are
 * supplied in every member so no fixed sibling rejects a permitted member.
 * For the genuine grouped profile, the group must contain a real inner operation.
 * A plain expression may group a single operand (5-(y)); syntax formatting must
 * preserve explicit groups. Standalone AST helpers may also accept ungrouped 5-y;
 * that is not by itself a complete six-consumer problem without a group witness.
 */
export type AlgebraicExpressionProblem = Readonly<{
    kind: 'algebra-expressions';
    expression: ExactSymbolicExpressionNode;
    symbols: readonly [AlgebraicSymbolDeclaration, ...AlgebraicSymbolDeclaration[]];
    restrictions: readonly AlgebraicDomainRestriction[];
    substitution: AlgebraicSubstitution;
    structuralExpression: AlgebraicStructuralExpression;
    structuralRelations: readonly [AlgebraicStructuralRelation, ...AlgebraicStructuralRelation[]];
    groupedOperands: readonly [AlgebraicGroupedOperand, ...AlgebraicGroupedOperand[]];
    context: AlgebraicExpressionContext;
}>;

export type AffineExpressionId = string;
export type AffineNodeId = string;
export type AffineSymbolId = string;

/**
 * Same actual14 syntax, not a duplicated recursive union. Accepted affine arithmetic
 * grammar is number/variable/group/negation/binary arithmetic; no powers are needed.
 * EVERY subtree must normalize to an affine map. Multiplication has a proved constant
 * child; division has a proved nonzero constant denominator. Syntactic variable use
 * does not disprove constancy: (x-x+1) is constant1. x/x is outside this all-Q family.
 * Unique nonempty occurrence IDs within each tree, exact coherent literal spelling,
 * genuine written grouping, no cycles/sparse data or evaluated symbolic value fields.
 */
export type AffineExpression = Readonly<{
    expressionId: AffineExpressionId;
    domainId: string;
    root: ExactSymbolicExpressionNode;
}>;

/** All declarations are independent unrestricted rational domains; not finite tests. */
export type CommonAffineDomain = Readonly<{
    domainId: string;
    kind: 'independent-rational-variables';
    symbols: readonly [AlgebraicSymbolDeclaration, ...AlgebraicSymbolDeclaration[]];
}>;

/** Sorted unique declared symbols, nonzero coefficients only; omission means exact0. */
export type ExactAffineNormalForm = Readonly<{
    constant: AlgebraicScalar;
    coefficients: readonly Readonly<{symbolId: AffineSymbolId; coefficient: AlgebraicScalar}>[];
}>;
export type ExactCoefficientArithmetic = Extract<ExactNumericReductionEvidence, {kind: 'binary'}>;
export type AffineComponentArithmetic = Readonly<{
    /** null is the constant; include the full child-symbol union even when it cancels. */
    symbolId: AffineSymbolId | null;
    arithmetic: ExactCoefficientArithmetic;
}>;

/** One inductive step per ORIGINAL occurrence; every dependency precedes its parent. */
export type AffineNormalizationStep = Readonly<{
    nodeId: AffineNodeId;
    result: ExactAffineNormalForm;
}> & (
    | Readonly<{kind: 'literal'; value: AlgebraicScalar}>
    | Readonly<{kind: 'variable'; symbolId: AffineSymbolId;
        /** Always1, independent of any assignment, including when the variable later cancels. */
        unitCoefficient: Readonly<{numerator: 1; denominator: 1}>}>
    | Readonly<{kind: 'group'; innerNodeId: AffineNodeId}>
    | Readonly<{kind: 'negation'; operandNodeId: AffineNodeId;
        /** Multiply every constant/coefficient by -1, with exact supplied arithmetic. */
        components: readonly AffineComponentArithmetic[]}>
    | Readonly<{kind: 'add' | 'subtract'; leftNodeId: AffineNodeId; rightNodeId: AffineNodeId;
        components: readonly AffineComponentArithmetic[]}>
    | Readonly<{kind: 'multiply'; constantNodeId: AffineNodeId; affineNodeId: AffineNodeId;
        constantFactor: AlgebraicScalar; components: readonly AffineComponentArithmetic[]}>
    | Readonly<{kind: 'divide'; numeratorNodeId: AffineNodeId; constantDenominatorNodeId: AffineNodeId;
        nonzeroDenominator: AlgebraicScalar; components: readonly AffineComponentArithmetic[]}>
);
export type AffineNormalizationProof = Readonly<{
    expressionId: AffineExpressionId;
    steps: readonly [AffineNormalizationStep, ...AffineNormalizationStep[]];
    rootNormalForm: ExactAffineNormalForm;
}>;
/** Equal complete maps prove identity for EVERY assignment in the same named all-Q domain. */
export type UniversalAffineIdentityProof = Readonly<{
    domainId: string;
    leftExpressionId: AffineExpressionId;
    rightExpressionId: AffineExpressionId;
    leftNormalization: AffineNormalizationProof;
    rightNormalization: AffineNormalizationProof;
    commonNormalForm: ExactAffineNormalForm;
}>;

export type AffineRewriteReference = Readonly<{
    beforeExpressionId: AffineExpressionId;
    afterExpressionId: AffineExpressionId;
    beforeSubtreeId: AffineNodeId;
    afterSubtreeId: AffineNodeId;
}>;
/** Every step changes only its referenced subtree; untouched syntax and IDs persist. */
export type AffineRewriteStep = AffineRewriteReference & (
    | Readonly<{kind: 'distribution'; direction: 'factored-to-expanded' | 'expanded-to-factored';
        scalar: AlgebraicScalar;
        addendNodeIds: readonly [AffineNodeId, AffineNodeId, ...AffineNodeId[]];
        productNodeIds: readonly [AffineNodeId, AffineNodeId, ...AffineNodeId[]];
        coefficientProducts: readonly ExactCoefficientArithmetic[]}>
    | Readonly<{kind: 'collection'; symbolId: AffineSymbolId;
        /** Complete signed same-symbol terms at one additive level, including implicit±1. */
        terms: readonly [
            Readonly<{termNodeId: AffineNodeId; variableOccurrenceId: AffineNodeId; signedCoefficient: AlgebraicScalar}>,
            Readonly<{termNodeId: AffineNodeId; variableOccurrenceId: AffineNodeId; signedCoefficient: AlgebraicScalar}>,
            ...Readonly<{termNodeId: AffineNodeId; variableOccurrenceId: AffineNodeId; signedCoefficient: AlgebraicScalar}>[]];
        coefficientSums: readonly ExactCoefficientArithmetic[];
        collectedCoefficient: AlgebraicScalar}>
    | Readonly<{kind: 'association'; operation: 'addition' | 'multiplication';
        orderedOperandNodeIds: readonly [AffineNodeId, AffineNodeId, AffineNodeId];
        beforeGrouping: 'left' | 'right'; afterGrouping: 'left' | 'right'}>
    | Readonly<{kind: 'commutation'; operation: 'addition' | 'multiplication';
        /** Actual nonidentical operands swap; the witness is not an unchanged-expression badge. */
        operandNodeIds: readonly [AffineNodeId, AffineNodeId]}>
    | Readonly<{kind: 'constant-arithmetic'; arithmetic: ExactCoefficientArithmetic}>
    | Readonly<{kind: 'coefficient-normalization'; proof: UniversalAffineIdentityProof}>
);

export type ExactAffineBinding = Readonly<{
    symbolId: AffineSymbolId;
    value: AlgebraicScalar;
    notation: AlgebraicNotation;
}>;
export type AffineOccurrenceReplacement = Readonly<{
    occurrenceNodeId: AffineNodeId;
    symbolId: AffineSymbolId;
    value: AlgebraicScalar;
    notation: AlgebraicNotation;
}>;
/** A side may be constant-only after cancellation: empty replacements/work are genuine. */
export type ExactAffineEvaluation = Readonly<{
    sourceExpressionId: AffineExpressionId;
    /** Every and only original variable occurrence; same-ID exact replacement in calculation.expression. */
    replacements: readonly AffineOccurrenceReplacement[];
    calculation: ExactNumericCalculation;
}>;
/** An assignment disproves one proposed identity; it is never substituted for the common domain. */
export type AffineCounterexample = Readonly<{
    domainId: string;
    bindings: readonly [ExactAffineBinding, ...ExactAffineBinding[]];
    left: ExactAffineEvaluation;
    right: ExactAffineEvaluation;
    unequalValues: Readonly<{left: AlgebraicScalar; right: AlgebraicScalar}>;
}>;

export type AlgebraExpressionEquivalenceProblem = Readonly<{
    kind: 'algebra-expression-equivalence';
    domain: CommonAffineDomain;
    /** Unique expression IDs, including every full rewrite snapshot; occurrences scoped per tree. */
    expressions: readonly [AffineExpression, AffineExpression, ...AffineExpression[]];
    validIdentity: Readonly<{
        /** Original source contains a variable: invariant AlgebraicExpression is real. */
        sourceExpressionId: AffineExpressionId;
        equivalentExpressionId: AffineExpressionId;
        steps: readonly [AffineRewriteStep, ...AffineRewriteStep[]];
        universalProof: UniversalAffineIdentityProof;
    }>;
    comparison: Readonly<{
        /** Exactly the validIdentity source, including on a false-candidate member. */
        sourceExpressionId: AffineExpressionId;
        candidateExpressionId: AffineExpressionId;
    }> & (
        | Readonly<{kind: 'equivalent'; universalProof: UniversalAffineIdentityProof}>
        | Readonly<{kind: 'not-equivalent'; sourceNormalization: AffineNormalizationProof;
            candidateNormalization: AffineNormalizationProof;
            differingComponent: Readonly<{symbolId: AffineSymbolId | null;
                sourceCoefficient: AlgebraicScalar; candidateCoefficient: AlgebraicScalar}>;
            counterexample: AffineCounterexample}>
    );
    /** The source adds a scaled adjustment, using the offset and original score named here. */
    scoreContext?: Readonly<{
        scoreSymbolId: AffineSymbolId;
        adjustmentMultiplier: AlgebraicScalar;
        preliminaryOffset: AlgebraicScalar;
    }>;
}>;

export type AlgebraScoreContextProblem = AlgebraExpressionEquivalenceProblem & Required<Pick<AlgebraExpressionEquivalenceProblem, 'scoreContext'>>;

type StatementVariable = Readonly<Pick<AlgebraicSymbolDeclaration, 'symbolId' | 'symbol'>>;
type StatementRationalDomain = Readonly<Omit<AlgebraicVariableDomain, 'kind'> & {kind: 'rational'}>;

/** Nonempty ambient mathematical universe; a candidate list does not redefine it. */
export type StatementAmbientDomain =
    | Readonly<{kind: 'numeric'; values: StatementRationalDomain}>
    | Readonly<{kind: 'finite'; values: readonly [AlgebraicScalar, ...AlgebraicScalar[]]}>;

export type ExactEquation = Readonly<{
    operator: 'equal'; left: ExactSymbolicExpressionNode; right: ExactSymbolicExpressionNode
}>;
export type ExactStrictInequality = Readonly<{
    operator: 'less' | 'greater'; left: ExactSymbolicExpressionNode; right: ExactSymbolicExpressionNode
}>;
export type ExactAlgebraicStatement = ExactEquation | ExactStrictInequality;

/**
 * One mathematical assignment, with no candidate identity or original occurrence list.
 * A verification/ambient truth row can use any member of the AMBIENT domain even if
 * that value was not supplied in candidateUniverse. Side rows prove all replacements.
 */
export type StatementBinding = Readonly<{symbolId: string; value: AlgebraicScalar; notation: AlgebraicNotation}>;
export type StatementOccurrenceReplacement = Readonly<{
    occurrenceNodeId: string; symbolId: string; value: AlgebraicScalar; notation: AlgebraicNotation
}>;
export type StatementSideEvaluation = Readonly<{
    /** EXACT complete original variable occurrences on this side, each once. */
    replacements: readonly StatementOccurrenceReplacement[];
    /** Original same-ID syntax after replacement; literal sides may have no work. */
    calculation: ExactNumericCalculation;
}>;
export type StatementAssignmentCheck = Readonly<{
    binding: StatementBinding;
    left: StatementSideEvaluation;
    right: StatementSideEvaluation;
    /** Operator matches the original statement; final exact side values prove truth. */
    comparison: Readonly<{
        operator: 'equal' | 'less' | 'greater'; leftValue: AlgebraicScalar; rightValue: AlgebraicScalar; truth: boolean
    }>;
}>;
export type StatementCandidate = Readonly<{id: string; value: AlgebraicScalar; notation: AlgebraicNotation}>;
/** A candidate ID annotates this row only; it never constrains a core binding type. */
export type StatementCandidateCheck = StatementAssignmentCheck & Readonly<{candidateId: string}>;
export type RestrictedCandidateSolutions = Readonly<{
    /** Precisely the true candidate rows, preserving their input order; empty is valid. */
    candidateIds: readonly string[];
    values: readonly AlgebraicScalar[];
}>;

/** Only unrestricted Q yields this complete open half-line tag. */
export type StrictRaySolution = Readonly<{
    kind: 'ray'; boundary: AlgebraicScalar; direction: 'less' | 'greater'; boundaryIncluded: false;
    /** Positive step; all positive integer n give distinct admitted satisfying values. */
    infiniteFamily: Readonly<{
        kind: 'boundary-plus-positive-integer-step'; base: AlgebraicScalar;
        direction: 'subtract' | 'add'; step: AlgebraicScalar
    }>;
}>;
/** Exact rational-domain intersection, preserving endpoints and holes. */
export type RestrictedIntervalSolution = Readonly<{
    kind: 'interval'; lower: AlgebraicDomainBound | null; upper: AlgebraicDomainBound | null;
    excludedValues: readonly AlgebraicScalar[];
    /** Strictly ordered safe rational subinterval, inside the result and avoiding holes. */
    infiniteSubinterval: Readonly<{lower: AlgebraicScalar; upper: AlgebraicScalar; interior: AlgebraicScalar}>;
}>;
export type AmbientStatementSolution =
    | Readonly<{kind: 'empty'; reason: 'constant-contradiction' | 'outside-domain' | 'domain-excluded-by-bound'}>
    | Readonly<{kind: 'all-domain'; reason: 'constant-identity' | 'domain-entirely-satisfies-bound'}>
    | Readonly<{kind: 'singleton'; value: AlgebraicScalar; notation: AlgebraicNotation}>
    | Readonly<{kind: 'finite'; values: readonly [AlgebraicScalar, ...AlgebraicScalar[]]}>
    | StrictRaySolution
    | RestrictedIntervalSolution;

/** Full solution cardinality, proved from the actual solution/domain rather than candidate rows. */
export type StatementSolutionCardinality =
    | Readonly<{kind: 'finite'; count: number}>
    | Readonly<{kind: 'infinite'}>;

/** Exactly x+p=q / p*x=q; p/q are literal scalars and x occurs once. */
export type ElementaryEquationForm =
    | Readonly<{kind: 'additive'; variableNodeId: string; addend: AlgebraicScalar; total: AlgebraicScalar}>
    | Readonly<{kind: 'multiplicative'; variableNodeId: string; coefficient: AlgebraicScalar; total: AlgebraicScalar}>;
export type EquationTransformation =
    | Readonly<{
        kind: 'subtract-same-addend'; before: ExactEquation; operand: AlgebraicScalar;
        after: ExactEquation; rightDifference: AlgebraicScalar
    }>
    | Readonly<{
        kind: 'divide-by-nonzero-coefficient'; before: ExactEquation; divisor: AlgebraicScalar;
        after: ExactEquation; rightQuotient: AlgebraicScalar
    }>
    | Readonly<{kind: 'constant-comparison'; leftConstant: AlgebraicScalar; rightConstant: AlgebraicScalar; equal: boolean}>;
export type ElementaryEquationSolutionWitness =
    | Readonly<{
        kind: 'isolated-variable'; transformations: readonly [EquationTransformation, ...EquationTransformation[]];
        algebraicValue: AlgebraicScalar; admissible: boolean;
        /** Present/true iff admissible; independent of finite candidate membership. */
        verification: StatementAssignmentCheck | null
    }>
    | Readonly<{
        kind: 'zero-coefficient'; coefficient: AlgebraicScalar; constant: AlgebraicScalar;
        constantTruth: boolean; classification: 'all-domain' | 'empty'
    }>
    | Readonly<{
        kind: 'nonnegative-addend-exceeds-total'; addend: AlgebraicScalar; total: AlgebraicScalar;
        /** x>=0 and p>q give x+p>=p>q without storing a negative q-p auxiliary value. */
        addendGreaterThanTotal: true
    }>;

type StatementNamedQuantity<Meaning extends string> = Readonly<{
    quantityId: string; meaning: Meaning; unit: AlgebraicUnit
}>;
type StatementConstantQuantity<Meaning extends string> = StatementNamedQuantity<Meaning> & Readonly<{
    value: AlgebraicScalar; notation: AlgebraicNotation
}>;
/** Small semantic grammar, not arbitrary expression/context graphs or generated prose. */
export type ElementaryEquationContext =
    | Readonly<{
        /** Abstract mathematical relation admits signed/unrestricted rational inputs. */
        kind: 'number-relation'; relationship: 'sum' | 'scaled-value';
        variableQuantity: StatementNamedQuantity<'input-number'>;
        constantQuantity: StatementConstantQuantity<'added-number' | 'scale-factor'>;
        resultQuantity: StatementConstantQuantity<'resulting-number'>
    }>
    | Readonly<{
        kind: 'combined-amounts';
        variableQuantity: StatementNamedQuantity<'initial-amount'>;
        addedQuantity: StatementConstantQuantity<'added-amount'>;
        totalQuantity: StatementConstantQuantity<'total-amount'>
    }>
    | Readonly<{
        kind: 'equal-groups';
        variableQuantity: StatementNamedQuantity<'group-count' | 'amount-per-group' | 'duration'>;
        multiplierQuantity: StatementConstantQuantity<'amount-per-group' | 'group-count' | 'rate'>;
        totalQuantity: StatementConstantQuantity<'total-amount'>
    }>;
/**
 * Actual signed context metadata supplies degrees Celsius / meters / dollars and datum.
 * No invented temperature dimensions and no changes to earlier AlgebraicUnit.
 * A mathematical threshold model uses the declared ambient domain; no hidden restriction.
 */
export type StrictThresholdContext = Readonly<{
    kind: 'strict-threshold'; context: OrderedSignedContextMetadata;
    quantityId: string;
    threshold: Readonly<{quantityId: string; value: AlgebraicScalar; notation: AlgebraicNotation}>;
    relationship: 'strictly-below-threshold' | 'strictly-above-threshold'
}>;

type StatementBackbone = Readonly<{
    variable: StatementVariable;
    ambientDomain: StatementAmbientDomain;
    /** Dense nonempty finite collection of unique admitted exact values and unique IDs. */
    candidateUniverse: readonly [StatementCandidate, ...StatementCandidate[]];
    /** Exactly one candidate row's binding in symbolId, canonical value AND exact notation. */
    assignment: StatementBinding;
    /** Complete one-to-one rows in candidate order, sharing values/notation with their candidates. */
    candidateChecks: readonly [StatementCandidateCheck, ...StatementCandidateCheck[]];
    restrictedSolutions: RestrictedCandidateSolutions;
    /**
     * Numeric ambient domain: empty array. Finite ambient domain: COMPLETE one row for every
     * ambient value, even for empty/all/singleton results and values absent from candidates.
     */
    ambientChecks: readonly StatementAssignmentCheck[];
    /** Validated from complete original relation/domain, never inferred from candidate subset. */
    ambientSolution: AmbientStatementSolution;
    /** Finite count is a nonnegative safe integer; never a numeric Infinity sentinel. */
    solutionCardinality: StatementSolutionCardinality
}>;
export type AlgebraicEquationProblem = StatementBackbone & Readonly<{
    kind: 'algebra-equations'; statement: ExactEquation; form: ElementaryEquationForm;
    solutionWitness: ElementaryEquationSolutionWitness; context: ElementaryEquationContext;
    /** The first inverse step reduces the original to the one-step statement above. */
    twoStep?: Readonly<{
        original: ExactEquation;
        firstTransformation: Exclude<EquationTransformation, {kind: 'constant-comparison'}>;
        arithmetic: ExactNumericCalculation;
        originalCheck: StatementAssignmentCheck;
        form: 'scaled-then-added' | 'added-then-scaled';
        story?: Readonly<{kind: 'taxi-fare' | 'ticket-bundle'}>;
    }>;
}>;

/** Every relevant supplied location agrees exactly with axis tick/index/sign/magnitude. */
export type InequalitySolutionLine = Readonly<{
    axis: SignedRationalAxis;
    boundary: SignedRationalLocation;
    /** Complete finite members/domain endpoints/exclusions required by actual ambient solution. */
    auxiliaryLocations: readonly SignedRationalLocation[]
}>;
export type AlgebraicInequalityProblem = StatementBackbone & Readonly<{
    kind: 'algebra-inequalities'; statement: ExactStrictInequality;
    /** Left standalone declared variable; right exact literal; no compound expression sides. */
    bound: Readonly<{variableNodeId: string; value: AlgebraicScalar; notation: AlgebraicNotation; direction: 'less' | 'greater'}>;
    solutionLine: InequalitySolutionLine; context: StrictThresholdContext;
    /** The solved strict bound above retains the original relation and its inverse steps. */
    twoStep?: Readonly<{
        original: ExactStrictInequality;
        afterOffset: ExactStrictInequality;
        coefficient: ExactNumericLiteral;
        offset: ExactNumericLiteral;
        threshold: ExactNumericLiteral;
        reversesOperator: boolean;
        story: Readonly<{kind: 'relative-elevation' | 'voucher-balance'}>;
    }>;
}>;

/** Both candidate-checking and solution-meaning leaves accept every complete member. */
export type AlgebraicStatementProblem = AlgebraicEquationProblem | AlgebraicInequalityProblem;

/** Exactly one of these four infinite named sets, not a finite table of examples. */
export type VariableMeaningDomain = Readonly<{
    domainId: string;
    name: 'rational-numbers' | 'integers' | 'nonnegative-rational-numbers' | 'nonnegative-integers';
    /** Exact14 domain: unrestricted Q/Z, or inclusive lower0; no upper bound/exclusions. */
    set: AlgebraicVariableDomain
}>;
export type VariableMeaningSymbol = Readonly<{symbolId: string; symbol: string}>;
export type VariableMeaningQuantity =
    | Readonly<{kind: 'number'; referent: 'mathematical-number'; unit: 'none'}>
    | Readonly<{kind: 'count'; referent: 'tokens-in-a-bag'; unit: 'tokens'}>
    | Readonly<{kind: 'length'; referent: 'segment-length'; unit: 'meters'}>;

export type ParticularUnknownMeaning = Readonly<{
    kind: 'particular-unknown'; situation: 'one-fixed-situation';
    uniqueValueWitness: Readonly<{
        leftNormalization: AffineNormalizationProof;
        rightNormalization: AffineNormalizationProof;
        /** Exact left-minus-right coefficient a and constant b; a is nonzero. */
        coefficientDifference: ExactCoefficientArithmetic;
        constantDifference: ExactCoefficientArithmetic;
        /** Exact division (-b)/a; result is in the NAMED domain. */
        inverseArithmetic: ExactCoefficientArithmetic;
        uniqueValue: AlgebraicScalar;
        /**
         * Reuses16 outer binding/per-side exact calculations, including zero replacements
         * on a literal side. Its binding value is uniqueValue and its comparison is true.
         * No candidate ID/list or learner-selected assignment is needed in this package.
         */
        verification: StatementAssignmentCheck
    }>
}>;
export type GeneralizedNumberMeaning = Readonly<{
    kind: 'arbitrary-generalized-number'; quantifier: 'for-every-domain-member';
    /** Actual15 universal coefficient-map induction, not finite substitution agreement. */
    universalProof: UniversalAffineIdentityProof;
    /** All four named sets are subsets of Q; proofDomain is explicitly the all-Q superset. */
    domainInclusion: 'named-domain-subset-of-rationals'
}>;

export type AlgebraVariableMeaningProblem = Readonly<{
    kind: 'algebra-variable-models';
    domain: VariableMeaningDomain;
    symbol: VariableMeaningSymbol;
    quantity: VariableMeaningQuantity;
    /**
     * Actual15 all-Q normalization domain containing EXACTLY the primary symbol.
     * Separate from named Q/Z/N domain; do not relabel an integer set as all Q.
     */
    proofDomain: CommonAffineDomain;
    /** Exactly the two relation sides, sharing proofDomain.domainId and declared symbol. */
    expressions: readonly [AffineExpression, AffineExpression];
    relation: Readonly<{leftExpressionId: string; rightExpressionId: string}>;
    role: ParticularUnknownMeaning | GeneralizedNumberMeaning
}>;

export type AlgebraVariableVariationProblem = import('./algebra-variable-use.ts').AlgebraVariableVariationProblem;
export type AlgebraVariableUseProblem = AlgebraVariableMeaningProblem | AlgebraVariableVariationProblem;

/** Closed REAL interval with exact rational endpoints; not a rational-only point set. */
export type CovariationRealDomain = Readonly<{
    kind: 'real'; minimum: AlgebraicScalar; maximum: AlgebraicScalar;
}>;
/** Actual first/last nonnegative INTEGER inputs, minimum<maximum; at least two values. */
export type CovariationCountDomain = Readonly<{
    kind: 'integer'; minimum: AlgebraicScalar; maximum: AlgebraicScalar;
}>;
export type CovariationQuantityDomain = CovariationRealDomain | CovariationCountDomain;

type CovariationQuantityIdentity = Readonly<{
    quantityId: string;
    symbolId: string;
    /** Actual14 unambiguous letter-led symbol, distinct from the other quantity symbol. */
    symbol: string;
    unit: AlgebraicUnit;
}>;
export type CovaryingInputQuantity = CovariationQuantityIdentity & (
    | Readonly<{meaning: 'elapsed-time' | 'rental-duration' | 'production-time'; domain: CovariationRealDomain}>
    | Readonly<{meaning: 'item-count'; domain: CovariationCountDomain}>
);
/** Every cost, distance and length OUTPUT has a nonnegative REAL admissible envelope. */
export type CovaryingOutputQuantity = CovariationQuantityIdentity & Readonly<{
    meaning: 'distance-traveled' | 'rental-cost' | 'total-cost' | 'total-length';
    domain: CovariationRealDomain;
}>;
export type CovaryingQuantity = CovaryingInputQuantity | CovaryingOutputQuantity;

/** Primitive situation facts, coherent even when no quantitative-origin proof is selected. */
export type AffineQuantityContext = Readonly<{
    /** Exact named rate×input=output and initial+output=output identities; no conversions. */
    rateUnit: AlgebraicUnit;
    initialUnit: AlgebraicUnit;
}> & (
    | Readonly<{kind: 'constant-speed'; timeQuantityId: string; distanceQuantityId: string;
        speed: AlgebraicScalar; speedNotation: AlgebraicNotation}>
    | Readonly<{kind: 'rental-charge'; durationQuantityId: string; costQuantityId: string;
        initialCharge: AlgebraicScalar; initialChargeNotation: AlgebraicNotation;
        hourlyCharge: AlgebraicScalar; hourlyChargeNotation: AlgebraicNotation}>
    | Readonly<{kind: 'item-purchase'; countQuantityId: string; costQuantityId: string;
        fixedCharge: AlgebraicScalar; fixedChargeNotation: AlgebraicNotation;
        itemPrice: AlgebraicScalar; itemPriceNotation: AlgebraicNotation}>
    | Readonly<{kind: 'constant-production'; timeQuantityId: string; lengthQuantityId: string;
        initialLength: AlgebraicScalar; initialLengthNotation: AlgebraicNotation;
        lengthPerTime: AlgebraicScalar; lengthPerTimeNotation: AlgebraicNotation}>
);

/** Outer output=RHS equation, not an equation-shaped expression node and never f(x). */
export type AffineCovariationEquation = Readonly<{
    outputSymbolId: string;
    inputSymbolId: string;
    /** Exact actual14 syntax, restricted by the complete affine proof below. */
    right: ExactSymbolicExpressionNode;
    /** Positive slope, nonnegative intercept; BOTH zero and positive intercepts are admitted. */
    slope: AlgebraicScalar; slopeNotation: AlgebraicNotation;
    intercept: AlgebraicScalar; interceptNotation: AlgebraicNotation;
}>;

/**
 * Complete ORIGINAL-tree coefficient induction, common to EVERY proof variant.
 * proofDomain has EXACTLY the input declaration with actual unrestricted all-Q domain.
 * rhsExpression uses that domainId and the EXACT equation.right tree/IDs/notation.
 * normalization proves root map intercept+slope*input, with slope>0/intercept>=0.
 *
 * This all-Q metadata retains its identity. Its unpowered rational-coefficient affine
 * induction also holds over R: rational constants embed, arithmetic preserves maps,
 * multiplication has a proved constant child, division a proved NONZERO constant.
 * EVERY original subtree passes. Therefore the same rule is defined on the whole
 * named real input interval, without pretending Q=R or inferring a law from samples.
 * No free boolean claiming real extension and no duplicate real AST is needed.
 */
export type CovariationAffineLawProof = Readonly<{
    proofDomain: CommonAffineDomain;
    rhsExpression: AffineExpression;
    normalization: AffineNormalizationProof;
}>;

/** One exact instance of the SAME equation; only the original input is substituted. */
export type CovariationValueWitness = Readonly<{
    input: AlgebraicScalar; inputNotation: AlgebraicNotation;
    scaledInput: AlgebraicScalar; scaledInputNotation: AlgebraicNotation;
    output: AlgebraicScalar; outputNotation: AlgebraicNotation;
    evaluation: Readonly<{
        binding: StatementBinding;
        /** Complete original RHS input occurrences, same IDs and exact binding spelling. */
        replacements: readonly StatementOccurrenceReplacement[];
        /** Generic actual14 calculation; empty power/reduction arrays may be valid. */
        calculation: ExactNumericCalculation;
    }>;
}>;

/**
 * Positive affine monotonicity plus the exact endpoint evaluations proves WHOLE-domain
 * image bounds and inclusion in the real output envelope. For real input, every value
 * in the closed interval between these outputs is attained. For integer input, the
 * SAME endpoints bound the finite image but do NOT assert interior real values occur.
 */
export type CovariationDomainImage = Readonly<{
    atMinimumInput: CovariationValueWitness;
    atMaximumInput: CovariationValueWitness;
}> & (
    | Readonly<{imageKind: 'real-interval-image'}>
    | Readonly<{imageKind: 'discrete-endpoint-envelope'}>
);
export type CovariationTableRow = Readonly<{rowId: string; value: CovariationValueWitness}>;

/** Canonical input is x/horizontal, output y/vertical; the view never swaps these roles. */
export type CovariationGraphValue = Readonly<{
    point: RationalCoordinatePoint;
    value: CovariationValueWitness;
}>;
export type CovariationGraphWindow = Readonly<{
    /** Exact intersection of input domain, x range and affine preimage of y range. */
    minimumInput: AlgebraicScalar;
    maximumInput: AlgebraicScalar;
}>;
export type CovariationGraphGeometry =
    | Readonly<{kind: 'discrete-points';
        /** ALL consecutive admitted integer inputs within the full window; isolated points. */
        visibleValues: readonly [CovariationGraphValue, ...CovariationGraphValue[]]}>
    | Readonly<{kind: 'continuous-affine-segment';
        /** Full visible affine segment, mathematically justified by the real law above. */
        first: CovariationGraphValue; last: CovariationGraphValue;
        firstBoundary: 'domain-endpoint' | 'window-cut';
        lastBoundary: 'domain-endpoint' | 'window-cut'}>;
export type CovariationGraph = Readonly<{
    axes: RationalCoordinateAxes;
    horizontalQuantityId: string;
    verticalQuantityId: string;
    window: CovariationGraphWindow;
    /** Complete unique row-to-point map, preserving each row's exact input/output notation. */
    tablePoints: readonly [Readonly<{rowId: string; point: RationalCoordinatePoint}>,
        Readonly<{rowId: string; point: RationalCoordinatePoint}>,
        ...Readonly<{rowId: string; point: RationalCoordinatePoint}>[]];
    geometry: CovariationGraphGeometry;
}>;

/**
 * Explicit DESIGNATED quantity↔symbol/domain↔original relation/axis incidence proof.
 * This adds actual role-incidence relations to the common numerical correspondence;
 * it does not merely repeat NumericFunction totality/uniqueness under a role tag.
 */
export type CovariationDependencyProof = Readonly<{
    kind: 'designated-quantity-dependency';
    inputIncidence: Readonly<{
        quantityId: string; symbolId: string;
        /** Resolves to input.quantityId and hence its independently admitted full domain. */
        domainQuantityId: string;
        /** All and only ORIGINAL RHS input occurrences; unique set, any valid list order. */
        occurrenceNodeIds: readonly [string, ...string[]];
        horizontalQuantityId: string;
    }>;
    outputIncidence: Readonly<{
        quantityId: string; symbolId: string;
        /** Resolves to output.quantityId and its admissible real envelope. */
        domainQuantityId: string;
        isolatedLeftSymbolId: string;
        rightRootNodeId: string;
        verticalQuantityId: string;
    }>;
    /** Exact reference to the COMMON original-tree affine law, never another sampled rule. */
    lawExpressionId: string;
    /** Exactly domainImage's minimum/maximum ORIGINAL input values, in that order. */
    endpointInputValues: readonly [AlgebraicScalar, AlgebraicScalar];
}>;

/** Source rate minus the original RHS's proved input coefficient equals canonical0. */
export type CovariationRateLink = Readonly<{
    source: 'speed' | 'hourlyCharge' | 'itemPrice' | 'lengthPerTime';
    expressionId: string; rootNodeId: string; inputSymbolId: string;
    /** Subtraction operands [actual typed source rate, normalization root coefficient]. */
    equality: ExactCoefficientArithmetic;
}>;
/** Source initial amount minus the original RHS's proved constant equals canonical0. */
export type CovariationInitialLink = Readonly<{
    /** Constant-speed distance traveled has the explicitly defined zero-distance origin. */
    source: 'zero-distance-origin' | 'initialCharge' | 'fixedCharge' | 'initialLength';
    expressionId: string; rootNodeId: string;
    /** Subtraction operands [actual source initial amount, normalization root constant]. */
    equality: ExactCoefficientArithmetic;
}>;
/**
 * Symbolic model CONSTRUCTION from primitive situation facts, including exact unit,
 * quantity/symbol/domain and fact→coefficient relations. Not a model-name badge.
 */
export type CovariationOriginProof = Readonly<{
    kind: 'quantitative-origin';
    /** Input and output incidences, each exactly once; coherent alternate row order allowed. */
    quantitySymbols: readonly [
        Readonly<{quantityId: string; symbolId: string; domainQuantityId: string}>,
        Readonly<{quantityId: string; symbolId: string; domainQuantityId: string}>
    ];
    rateLink: CovariationRateLink;
    initialLink: CovariationInitialLink;
    unitRelations: readonly [
        /** rateUnit × input.unit = output.unit, with actual coherent named identities. */
        Readonly<{operation: 'multiplication'; first: AlgebraicUnit; second: AlgebraicUnit; result: AlgebraicUnit}>,
        /** initialUnit + output.unit = output.unit; no dimensional-only unit aliases. */
        Readonly<{operation: 'addition'; first: AlgebraicUnit; second: AlgebraicUnit; result: AlgebraicUnit}>
    ];
}>;

/**
 * Real selected proof constructions, not a copied profile/label/task field.
 * The tuples correspond to bare numerical correspondence, designated dependency,
 * and quantitative origin WITH designated dependency. No origin-only member.
 * Unselected proof objects are absent, not present with an ignored boolean flag.
 */
export type CovariationSelectedRelations =
    | readonly []
    | readonly [CovariationDependencyProof]
    | readonly [CovariationDependencyProof, CovariationOriginProof];

/** Uniform COMPLETE backbone accepted by ALL three consumers for EVERY proof member. */
export type AlgebraCovariationBackbone = Readonly<{
    kind: 'algebra-covariation';
    input: CovaryingInputQuantity;
    output: CovaryingOutputQuantity;
    context: AffineQuantityContext;
    equation: AffineCovariationEquation;
    lawProof: CovariationAffineLawProof;
    domainImage: CovariationDomainImage;
    table: readonly [CovariationTableRow, CovariationTableRow, ...CovariationTableRow[]];
    graph: CovariationGraph;
}>;
export type AlgebraCovariationProblem = AlgebraCovariationBackbone & Readonly<{
    selectedRelations: CovariationSelectedRelations;
    proportionClassification?: ProportionClassificationEvidence;
}>;

export type DirectProportionCovariationProblem = AlgebraCovariationBackbone & Readonly<{
    selectedRelations: readonly [];
    /** A zero-offset law with visible table and graph witnesses at 0, 1, and an integer input greater than 1. */
    directProportion: Readonly<{originRowId: string; unitRowId: string; comparisonRowId: string}>;
}>;
export type SignedProportionalLineProblem = import('./equations-and-slope.ts').SignedProportionalLineProblem;
export type SignedAffineQuantityProblem = import('./functions-and-bivariate-statistics.ts').SignedAffineQuantityProblem;
export type DependentEquationCovariationProblem = AlgebraCovariationProblem | DirectProportionCovariationProblem;

/** Each check records output divided by input for a distinct, nonzero input row. */
export type ProportionRatioCheck = Readonly<{rowId: string; ratio: AlgebraicScalar}>;
export type ProportionClassificationEvidence = Readonly<{
    kind: 'constant-ratio' | 'different-ratios';
    ratioChecks: readonly [ProportionRatioCheck, ProportionRatioCheck];
}>;

export type AffineProportionalityCandidateProblem = AlgebraCovariationProblem & Readonly<{
    proportionClassification: ProportionClassificationEvidence;
}>;

/** Exact linear or quadratic law on a closed interval beginning at the origin. */
export type ProportionalityCandidateProblem = Readonly<{
    kind: 'proportionality-candidate';
    coefficient: AlgebraicScalar;
    exponent: 1 | 2;
    axes: RationalCoordinateAxes;
    table: readonly [
        Readonly<{rowId: string; point: RationalCoordinatePoint}>,
        Readonly<{rowId: string; point: RationalCoordinatePoint}>,
        Readonly<{rowId: string; point: RationalCoordinatePoint}>
    ];
    /** Quadratic Bézier controls in coordinate units, including both domain endpoints. */
    curve: Readonly<{start: RationalCoordinatePoint; control: RationalCoordinatePoint; end: RationalCoordinatePoint}>;
    proportionClassification: ProportionClassificationEvidence;
}>;

export type ProportionalityClassificationProblem = AffineProportionalityCandidateProblem | ProportionalityCandidateProblem;

export type TriangleDeterminationCriterion = 'sss' | 'aaa' | 'sas' | 'asa' | 'aas' | 'ssa';

export type TriangleSsaIntersection = 'near' | 'tangent' | 'far';

export type TriangleDeterminationCase =
    | Readonly<{
        kind: 'sss';
        /** In order AB, AC, BC. */
        sides: readonly [number, number, number];
        longestSideIndex: 0 | 1 | 2;
        shorterSideSum: number;
        solutionCount: 0 | 1;
    }>
    | Readonly<{
        kind: 'aaa';
        /** In order at A, B, C. */
        angles: readonly [number, number, number];
        angleSum: number;
        solutionCount: 0 | 'many';
        /** When feasible, distinct equilateral side lengths witnessing noncongruence. */
        equilateralSides: readonly [number, number] | null;
    }>
    | Readonly<{kind: 'sas'; ab: number; ac: number; angleA: number; solutionCount: 1}>
    | Readonly<{kind: 'asa'; bc: number; angleB: number; angleC: number; solutionCount: 1}>
    | Readonly<{kind: 'aas'; ab: number; angleB: number; angleC: number; angleA: number; solutionCount: 1}>
    | Readonly<{
        kind: 'ssa';
        angleA: 30;
        ac: number;
        bc: number;
        /** Put A at the ray origin and C above the ray. */
        altitude: number;
        /** The x-coordinate of the perpendicular foot is the positive square root. */
        footDistanceSquared: number;
        /** Squared horizontal displacement from the foot to an arc intersection. */
        intersectionOffsetSquared: number;
        intersections: readonly TriangleSsaIntersection[];
        excludedPoint: 'origin' | 'behind-ray' | null;
        solutionCount: 0 | 1 | 2;
    }>;

export type ConstrainedTriangleClassificationProblem = Readonly<{
    kind: 'constrained-figure';
    profile: 'triangle-classification';
    criterion: TriangleDeterminationCriterion;
    cases: readonly [TriangleDeterminationCase, ...TriangleDeterminationCase[]];
}>;

type CircleMeasureRelationBase = Readonly<{
    kind: 'circle-measure-relations';
    site: 'garden' | 'fountain' | 'courtyard';
    dimension: 'radius' | 'diameter';
    radius: AlgebraicScalar;
    diameter: AlgebraicScalar;
    /** Exact coefficients, with Pi left symbolic. All lengths are in meters. */
    areaPiCoefficient: AlgebraicScalar;
    circumferencePiCoefficient: AlgebraicScalar;
}>;

export type CircleSingleMeasureProblem = CircleMeasureRelationBase & Readonly<{profile: 'area' | 'circumference'}>;
export type CircleAreaCircumferenceProblem = CircleMeasureRelationBase & Readonly<{profile: 'area-circumference'}>;
export type CircleMeasureRelationProblem = CircleSingleMeasureProblem | CircleAreaCircumferenceProblem;
export type ArcSectorMeasuresProblem = import('./arc-sector-problems.ts').ArcSectorMeasuresProblem;
export type CoordinateConicRelationsProblem = import('./coordinate-conic-problems.ts').CoordinateConicRelationsProblem;
export type DirectedSegmentRatioProblem = import('./coordinate-measure-problems.ts').DirectedSegmentRatioProblem;
export type CoordinatePolygonMeasuresProblem = import('./coordinate-measure-problems.ts').CoordinatePolygonMeasuresProblem;
export type MixedSystemProblem = import('./plane-equation-locus-problems.ts').MixedSystemProblem;
export type PlaneEquationLociProblem = import('./plane-equation-locus-problems.ts').PlaneEquationLociProblem;
export type CombinatorialEventSelectionsProblem = import('./combinatorial-event-problems.ts').CombinatorialEventSelectionsProblem;

export type SectionCoordinate = Readonly<{x: AlgebraicScalar; y: AlgebraicScalar; z: AlgebraicScalar}>;
export type SectionSolid = 'rectangular-prism' | 'rectangular-pyramid';
export type SectionOrientation = 'horizontal' | 'vertical' | 'slanted';
export type SectionShape = 'triangle' | 'rectangle' | 'trapezoid';
export type SectionDimensions = Readonly<{width: AlgebraicScalar; depth: AlgebraicScalar; height: AlgebraicScalar}>;
export type SectionCuttingPlane = Readonly<{normal: SectionCoordinate; constant: AlgebraicScalar}>;
export type SectionPolyhedron = Readonly<{
    vertices: readonly SectionCoordinate[];
    edges: readonly (readonly [number, number])[];
    faces: readonly (readonly number[])[];
}>;
export type SectionEdgeCrossing = Readonly<{edge: number; parameter: AlgebraicScalar; point: SectionCoordinate}>;
export type SectionBoundaryProof = Readonly<{
    crossings: readonly SectionEdgeCrossing[];
    /** A cyclic list of indices into crossings. Every crossing occurs once. */
    boundary: readonly number[];
    shape: SectionShape;
}>;
export type SolidPlaneSectionProblem = Readonly<{
    kind: 'solid-plane-sections';
    solid: SectionSolid;
    dimensions: SectionDimensions;
    geometry: SectionPolyhedron;
    orientation: SectionOrientation;
    plane: SectionCuttingPlane;
    /** A visible portion of the cutting plane whose boundary lies outside the section. */
    sheet: readonly [SectionCoordinate, SectionCoordinate, SectionCoordinate, SectionCoordinate];
    section: SectionBoundaryProof;
}>;
export type SpatialSectionProblem = import('./spatial-section-problems.ts').SpatialSectionProblem;
export type FunctionFamilyComparisonProblem = import('./function-family-comparison-problems.ts').FunctionFamilyComparisonProblem;

export type AngleEquationRelation = 'supplementary' | 'complementary' | 'vertical' | 'adjacent';
export type AngleEquationRayLabel = 'A' | 'B' | 'C' | 'D';
export type AngleEquationMarkedAngle = Readonly<{
    fromRay: AngleEquationRayLabel;
    toRay: AngleEquationRayLabel;
    expression: ExactSymbolicExpressionNode;
    degrees: number;
}>;
export type AngleEquationProofStep =
    | Readonly<{kind: 'collect'; equation: ExactEquation}>
    | Readonly<{kind: 'subtract-variable' | 'subtract-constant' | 'divide'; amount: AlgebraicScalar; equation: ExactEquation}>;
export type AngleEquationConfigurationProblem = Readonly<{
    kind: 'angle-equation-configurations';
    variable: Readonly<{symbolId: 'x'; symbol: 'x'}>;
    rays: Readonly<{A: number; B: number; C: number; D?: number}>;
    angles: readonly [AngleEquationMarkedAngle, AngleEquationMarkedAngle];
    target: 0 | 1;
    equation: ExactEquation;
    steps: readonly [AngleEquationProofStep, AngleEquationProofStep, AngleEquationProofStep];
    solution: AlgebraicScalar;
    substitution: ExactNumericCalculation;
}> & (
    | Readonly<{profile: 'vertical'}>
    | Readonly<{profile: Exclude<AngleEquationRelation, 'vertical'>; wholeDegrees: number}>
);

export type ScaleDrawingDimensions = Readonly<{width: AlgebraicScalar; height: AlgebraicScalar}>;
export type DrawingScale = Readonly<{
    /** Centimeters in the drawing and corresponding meters on the actual site. */
    drawingLength: AlgebraicScalar;
    actualLength: AlgebraicScalar;
    actualPerDrawingUnit: AlgebraicScalar;
}>;
type ScaleDrawingFigureBase = Readonly<{
    kind: 'scale-drawing-figures';
    context: 'park' | 'garden' | 'courtyard';
    drawing: ScaleDrawingDimensions;
    actual: ScaleDrawingDimensions;
    scale: DrawingScale;
}>;
export type ScaleDrawingCalculationProblem = ScaleDrawingFigureBase & (
    | Readonly<{profile: 'length'; measuredSide: 'width' | 'height'}>
    | Readonly<{profile: 'area'; drawingArea: AlgebraicScalar; areaMultiplier: AlgebraicScalar; actualArea: AlgebraicScalar}>
);
export type ScaleDrawingReproductionProblem = ScaleDrawingFigureBase & Readonly<{
    profile: 'reproduce'; newScale: DrawingScale; newDrawing: ScaleDrawingDimensions; drawingMultiplier: AlgebraicScalar;
}>;
export type ScaleDrawingFigureProblem = ScaleDrawingCalculationProblem | ScaleDrawingReproductionProblem;

export type PolygonAreaPointId = string;
/** Metric diagram geometry, structurally compatible with ExactCoordinateVertex; no axis/tick claim. */
export type PolygonAreaPoint = Readonly<{id: PolygonAreaPointId; x: AlgebraicScalar; y: AlgebraicScalar}>;
export type PolygonAreaBoundary = readonly [PolygonAreaPointId, PolygonAreaPointId, PolygonAreaPointId, ...PolygonAreaPointId[]];
export type PolygonAreaSegment = Readonly<{fromId: PolygonAreaPointId; toId: PolygonAreaPointId}>;

/** Exact measured source length or a proved length calculation; no learner-known/unknown flag. */
export type PolygonAreaLengthMeasure = Readonly<{
    measureId: string;
    segment: PolygonAreaSegment;
    value: AlgebraicScalar;
    notation: AlgebraicNotation;
}> & (
    /** Primitive SOURCE premise: both endpoints belong to source boundary/cell vertices/
     * source height feet. Every primitive is context-listed and grounds source-cell
     * base/height calculations. Target-only endpoint lengths cannot be primitive givens. */
    | Readonly<{kind: 'measured-length'}>
    | Readonly<{kind: 'sum-or-difference'; firstMeasureId: string; secondMeasureId: string;
        /** Correct addition/subtraction operands and result, all in the same length unit. */
        arithmetic: ExactCoefficientArithmetic}>
    | Readonly<{kind: 'scaled-length'; sourceMeasureId: string; factor: AlgebraicScalar;
        /** source length × nonnegative dimensionless factor; exact provided work. */
        arithmetic: ExactCoefficientArithmetic}>
);

/** Complete source shape facts, not an unchecked shape/profile name. */
export type PolygonAreaShapeFacts = Readonly<{
    orientation: 'clockwise' | 'counterclockwise';
    /** Every cyclic source edge exactly once, in boundary order. */
    sides: readonly Readonly<{edgeIndex: number; fromId: string; toId: string; squaredLength: AlgebraicScalar}>[];
    /** Complete maximal classes of equal ORIGINAL squared side lengths. Omit singletons;
     * groups are disjoint, indices unique, and each contains every edge of that length.
     * The view assigns tick styles to these supplied classes without deriving equality. */
    equalLengthEdgeGroups: readonly (readonly [number, number, ...number[]])[];
    /** Every original vertex once; dot/cross use (previous-vertex),(next-vertex), in that
     * order. Convex cross sign is OPPOSITE cyclic orientation; reflex has the same sign.
     * Classify reflex/straight before using dot sign for acute/right/obtuse. */
    angles: readonly Readonly<{vertexId: string; previousId: string; nextId: string;
        dotProduct: AlgebraicScalar; crossProduct: AlgebraicScalar;
        kind: 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex'}>[];
    /** All parallel nonidentical edge-index pairs, unique unordered pairs. */
    parallelEdgePairs: readonly Readonly<{firstEdgeIndex: number; secondEdgeIndex: number}>[];
}>;

/** Positive triangle and its exact perpendicular base/height geometry. */
export type PolygonAreaTriangle = Readonly<{
    cellId: string;
    vertices: readonly [PolygonAreaPointId, PolygonAreaPointId, PolygonAreaPointId];
    base: Readonly<{firstId: string; secondId: string; measureId: string}>;
    height: Readonly<{apexId: string; footId: string; measureId: string;
        /** Checked against the supporting base segment; extensions are NOT partition cuts. */
        footLocation: 'base-segment' | 'base-line-extension'}>;
    baseHeightProduct: ExactCoefficientArithmetic;
    halfProduct: ExactCoefficientArithmetic;
    area: AlgebraicScalar;
}>;
/** Actual maximal/atomic source partition segment, incident to exactly these two cells. */
export type PolygonAreaCut = PolygonAreaSegment & Readonly<{
    cutId: string;
    adjacentCellIds: readonly [string, string];
}>;
/** Complete term permutation and exact cumulative additions; a single term needs no additions. */
export type PolygonAreaSum = Readonly<{
    pieceIds: readonly [string, ...string[]];
    additions: readonly ExactCoefficientArithmetic[];
    total: AlgebraicScalar;
}>;

/** Rational Euclidean isometry; M^T M=I and det(M)=±1, never a shear or scaling. */
export type PolygonAreaIsometry = Readonly<{
    matrix: readonly [readonly [AlgebraicScalar, AlgebraicScalar], readonly [AlgebraicScalar, AlgebraicScalar]];
    translation: Readonly<{x: AlgebraicScalar; y: AlgebraicScalar}>;
}>;
export type PolygonAreaPlacement = Readonly<{
    placementId: string;
    sourceCellId: string;
    /** Every source cell appears exactly once for each integer copyIndex0..copyCount−1. */
    copyIndex: number;
    transform: PolygonAreaIsometry;
    /** Exact unique source-ID set {three vertices,height foot}; size3 if footId reuses
     * a vertex ID, otherwise4. Equal coordinates with distinct IDs retain both identities. */
    pointMap: readonly Readonly<{sourceId: string; targetId: string}>[];
    vertices: readonly [PolygonAreaPointId, PolygonAreaPointId, PolygonAreaPointId];
    heightFootId: PolygonAreaPointId;
    /** Unchanged source triangle area, checked geometrically and by exact isometry. */
    area: AlgebraicScalar;
}>;

/** Both source partition and actual rigid copy assembly are supplied to every fixed leaf. */
export type PolygonAreaAssembly = Readonly<{
    copyCount: number;
    targetBoundary: PolygonAreaBoundary;
    placements: readonly [PolygonAreaPlacement, PolygonAreaPlacement, ...PolygonAreaPlacement[]];
    /** Complete placement areas; independent containment/disjointness checks establish union. */
    areaSum: PolygonAreaSum;
    /** sourceArea×copyCount=targetArea, then targetArea÷copyCount=sourceArea. */
    copyAreaProduct: ExactCoefficientArithmetic;
    sourceAreaNormalization: ExactCoefficientArithmetic;
}> & (
    | Readonly<{areaDerivation: Readonly<{kind: 'rectangle-product';
        /** Adjacent perpendicular full target rectangle edges, not source cell lengths. */
        firstMeasureId: string; secondMeasureId: string; product: ExactCoefficientArithmetic}>}>
    /** This tagged branch uses exactly the enclosing assembly.areaSum; no duplicate sum. */
    | Readonly<{areaDerivation: Readonly<{kind: 'triangle-area-sum'}>}>
);

export type PolygonAreaDimensionRole = Readonly<{
    measureId: string;
    meaning: 'base-span' | 'perpendicular-height' | 'diagonal-span' | 'offset-span';
}>;
/** Semantic object/dimension identity, not a generated story, task or selected blank. */
export type PolygonAreaContext = Readonly<{
    kind: 'floor-region' | 'garden-bed' | 'fabric-panel';
    sourceRegionId: string;
    /** Exact nonempty dependency closure of every SOURCE-cell base/height measure,
     * including all primitive premises and required derived source lengths. Every node
     * in this closure has source boundary/cell-vertex/source-foot endpoints; no source
     * calculation depends on target-only geometry. Q projects its symbolic D-ID/factor
     * relations and primitive values, withholding derived numeric results/work. Other
     * assembly/target dependencies stay in S. Views lookup this supplied closure only. */
    dimensions: readonly [PolygonAreaDimensionRole, ...PolygonAreaDimensionRole[]];
}>;

export type CompositePolygonDimension = Readonly<{segment: PolygonAreaSegment; value: AlgebraicScalar}>;

export type CompositePolygonMeasuresProblem = Readonly<{
    kind: 'composite-polygon-measures';
    points: readonly PolygonAreaPoint[];
    boundary: PolygonAreaBoundary;
    contact: PolygonAreaSegment;
    units: Readonly<{length: 'meters'; area: 'square-meters'} | {length: 'centimeters'; area: 'square-centimeters'}>;
    context: Readonly<{kind: 'garden-bed' | 'fabric-panel'; dimensionThroughText: 'extensionHeight'}>;
    dimensions: Readonly<Record<'pentagonBase' | 'wallHeight' | 'roofRise' | 'extensionWidth' | 'extensionHeight', CompositePolygonDimension>>;
    pentagon: Readonly<{
        boundary: readonly [string, string, string, string, string];
        rectangleArea: ExactCoefficientArithmetic;
        doubledRoofArea: ExactCoefficientArithmetic;
        roofArea: ExactCoefficientArithmetic;
        area: ExactCoefficientArithmetic;
    }>;
    extension: Readonly<{boundary: readonly [string, string, string, string]; area: ExactCoefficientArithmetic}>;
    totalArea: ExactCoefficientArithmetic;
}>;

export type TrapezoidAreaDecompositionProblem = Readonly<{
    kind: 'trapezoid-area-decomposition';
    unit: 'cm' | 'm';
    /** Perpendicular distances between successive parallel segments. */
    widths: readonly [number, number];
    /** Lengths of the left edge, the marked parallel cut, and the right edge. */
    heights: readonly [number, number, number];
    pieceAreas: readonly [AlgebraicScalar, AlgebraicScalar];
    totalArea: AlgebraicScalar;
}>;

export type PolygonAreaDecompositionProblem = PolygonAreaDissectionProblem | CompositePolygonMeasuresProblem | TrapezoidAreaDecompositionProblem;

export type PolygonAreaDecompositionStoryProblem = PolygonAreaDissectionProblem | CompositePolygonMeasuresProblem | AreaDecompositionProblem;

export type PolygonAreaDissectionProblem = Readonly<{
    kind: 'polygon-area-dissection';
    /** Global exact geometry registry; IDs unique, equal coordinates may have distinct identities. */
    points: readonly [PolygonAreaPoint, ...PolygonAreaPoint[]];
    units: Readonly<{length: AlgebraicUnit; area: AlgebraicUnit}>;
    measures: readonly [PolygonAreaLengthMeasure, ...PolygonAreaLengthMeasure[]];
    source: Readonly<{
        regionId: string;
        boundary: PolygonAreaBoundary;
        shapeFacts: PolygonAreaShapeFacts;
        cells: readonly [PolygonAreaTriangle, PolygonAreaTriangle, ...PolygonAreaTriangle[]];
        /** Complete internal cell-edge arrangement, never an external altitude extension. */
        cuts: readonly [PolygonAreaCut, ...PolygonAreaCut[]];
        areaSum: PolygonAreaSum;
        area: AlgebraicScalar;
    }>;
    assembly: PolygonAreaAssembly;
    context: PolygonAreaContext;
}>;

/**
 * Canonical polygon area dissection invariants / full uniform acceptance:
 * - Common AreaCalculation; exact genuine eight shape/method schema bundles unchanged.
 *   Shape facts prove the selected source class. No invariant Polygon ancestor, copied
 *   raw ontology label, requested method/Ability/blank, prose answer or tray layout.
 * - Pure length L1 and square-area L2 identities use the existing named unit engine:
 *   length×length=area. Values/coordinates are in that ONE unit system, without conversions.
 * - Every triangle's base endpoints/apex are exactly its vertices, lengths positive and
 *   squared Euclidean distances equal supplied squared values. Foot lies on the base
 *   supporting line, altitude perpendicular; its segment/extension tag is exact.
 *   Area=(base×height)/2, exact. Derived lengths resolve acyclically to sufficient
 *   primitive measured source dimensions; source/target measure endpoints are checked.
 *   Context dimensions is exactly the source-cell base/height dependency closure, all
 *   source-owned. Q supplies its actual symbolic length relations/factors and primitive
 *   numeric values; arbitrary ratios are never presumed inferable from a diagram alone.
 *   Derived numeric values/work and assembly-only dependencies remain withheld in Q.
 * - Source polygon is simple/noncollinear; >=2 positive cells exactly partition it.
 *   Each cell is contained, cell interiors are pairwise disjoint, and the complete sum
 *   equals independent exact shoelace area. Vertex containment or equal sums ALONE
 *   never prove partition. Cuts are the complete non-boundary atomic cell edges with
 *   correct adjacent cells; touches/T-junction subdivisions are handled exactly.
 * - Shape facts contain every source side/angle/parallel pair and every maximal equal-
 *   length side class of size>=2, backed by exact side squares; no equality is inferred
 *   in a view. Triangle angles follow
 *   exact dot/squared-length predicates. Reflex angles are distinguished before using
 *   dot sign. Parallelogram/rhombus/kite/INCLUSIVE trapezoid use correct side/parallel
 *   relationships. Named quadrilaterals exclude straight consecutive vertices; a
 *   trapezoid's parallel pair must be opposite sides. Generic polygon may retain valid
 *   straight subdivisions. Canonical corpus includes >=5 convex AND concave
 *   nonrectilinear cases; no centroid/arbitrary-vertex fan assumption is accepted.
 * - copyCount is a positive integer; complete cells×copyCount placements preserve all
 *   vertices/height foot exactly under rational isometry. Target cells are contained,
 *   interiors disjoint and union equals its simple targetBoundary. Same full guard
 *   applies to original and assembled cells. Source area is NEVER confused with target
 *   copy area; right-triangle doubling has explicit2 normalization.
 * - Target rectangle-product branch proves actual rectangle geometry and adjacent full
 *   edge measures. Other coherent targets use complete exact triangle-area sums. Both
 *   methods remain available uniformly, so all4 fixed runtime leaves accept all8
 *   source families. Detached Q piece-tray positions are view layout, not generator data.
 * - Named correlated profiles stay: RightTriangle+Synthesis; AcuteTriangle+Decomposition;
 *   ObtuseTriangle+Decomposition; Parallelogram+Synthesis; Rhombus/Trapezoid/Kite/Polygon
 *   each+Decomposition. Four fixed plain/story leaves own ProcedureExecution plus
 *   SpatialGeneration or VisualDecomposition, and optional fixed TextualReception.
 * - CompositionQ retains the uncut ORIGINAL source outline/source-area identity and
 *   copyCount premise beside detached measured pieces/necessary target outline, no
 *   assembled placements/area result. S actual rigid assembly/whole/copy work and source answer.
 *   DecompositionQ measured source outline, no cuts/cell areas; S complete true cuts,
 *   cell base/height/work and source total. A given height bracket must not draw an
 *   unknown cut. StoryQ needs prose to identify a necessary dimension/source region;
 *   never duplicate every numeric premise on a fully sufficient diagram.
 * - Total guards validate counts before allocations, dense arrays before traversal and
 *   exact safe reduced values before Number conversion. Catch cycles/accessors. Accept
 *   coherent literal blueprints, alternate valid sum/proof orders and rational rotations
 *   beyond canonical templates; sampler scale/tick/readability caps do not narrow types.
 */

/** Maps each visual view identifier to its complete accepted mathematical payload. */
export type RightPrismBase =
    | Readonly<{kind: 'triangle'; width: number; height: number; slant: number}>
    | Readonly<{kind: 'trapezoid'; lower: number; upper: number; height: number; slant: number}>;
export type RightPrismMeasuresProblem = Readonly<{
    kind: 'right-prism-measures';
    task: 'volume' | 'surface';
    base: RightPrismBase;
    length: number;
    unit: 'cm' | 'm';
    baseArea: number;
    /** Lateral face areas in perimeter order from the lower horizontal edge. */
    lateralAreas: readonly number[];
    volume: number;
    surfaceArea: number;
}>;

export type PrismVolumeFormulaProblem = RectangularPrismVolumeProblem | RightPrismMeasuresProblem;

export type JoinedPrismMeasuresProblem = Readonly<{
    kind: 'joined-prism-measures';
    task: 'volume' | 'surface';
    unit: 'cm' | 'm';
    componentVolumes: readonly [number, number];
    componentSurfaceAreas: readonly [number, number];
    contactArea: number;
    totalVolume: number;
    exteriorSurfaceArea: number;
}> & (
    | Readonly<{assembly: 'cubes'; lowerEdge: number; upperEdge: number}>
    | Readonly<{
        assembly: 'triangular-prisms';
        leftWidth: number;
        rightWidth: number;
        commonHeight: number;
        leftSlant: number;
        rightSlant: number;
        depth: number;
        baseAreas: readonly [number, number];
    }>
);

export type CompositeVolumeDecompositionProblem = CompositePrismVolumeProblem | JoinedPrismMeasuresProblem;

export type CompositePrismSurfaceProblem = RightPrismMeasuresProblem | PolyhedralNetProblem | JoinedPrismMeasuresProblem;

export type TriangleCriteriaProblem = import('./triangle-criteria-problems.ts').TriangleCriteriaProblem;
export type TriangleSimilarityCorrespondenceProblem = import('./plane-classification-problems.ts').TriangleSimilarityCorrespondenceProblem;
export type PlaneMapMetricProblem = import('./plane-classification-problems.ts').PlaneMapMetricProblem;
export type PolygonSymmetryProblem = import('./plane-classification-problems.ts').PolygonSymmetryProblem;
export type GeometricSceneFeaturesProblem = import('./geometric-scene-features.ts').GeometricSceneFeaturesProblem;
export type PlaneTransformationProblem = import('./geometry-problems.ts').PlaneTransformationProblem;
export type PlaneMeasurementSceneProblem = import('./plane-measurement-scene.ts').PlaneMeasurementSceneProblem;
export type SolidMeasurementSceneProblem = import('./solid-measurement-scene.ts').SolidMeasurementSceneProblem;
export type FigureMeasurementSceneProblem = import('./figure-measurement-scene.ts').FigureMeasurementSceneProblem;
export type DigitalMeasurementSceneProblem = PlaneMeasurementSceneProblem | SolidMeasurementSceneProblem | FigureMeasurementSceneProblem;
export type PlaneGridResizingProblem = import('./geometry-problems.ts').PlaneGridResizingProblem;
export type MotifTransformationProblem = import('./geometry-problems.ts').MotifTransformationProblem;
export type ShapeModelDissectionProblem = import('./shape-model-dissection.ts').ShapeModelDissectionProblem;
export type UnitCubeVolumePairProblem = import('./unit-cube-volume-pairs.ts').UnitCubeVolumePairProblem;
export type PlaneGridMotionProblem = import('./geometry-problems.ts').PlaneGridMotionProblem;
export type PlanePointFunctionProblem = Readonly<{map: PlaneTransformationProblem}>;
export type SolidRigidMotionProblem = import('./solid-rigid-motion.ts').SolidRigidMotionProblem;
export type PlaneAngleTheoremProblem = import('./geometry-problems.ts').PlaneAngleTheoremProblem;
export type TriangleMotionProofProblem = import('./euclidean-proof-problems.ts').TriangleMotionProof;
export type ModelReferenceProblem = import('./model-reference-problems.ts').ModelReferenceProblem;
export type SamplingErrorProblem = import('./randomized-inference-problems.ts').SamplingErrorProblem;
export type RandomizedTreatmentProblem = import('./randomized-inference-problems.ts').RandomizedTreatmentProblem;
export type SurveyOutputProblem = import('./survey-output.ts').SurveyOutputProblem;
export type StudyDesignProblem = import('./study-design-problems.ts').StudyDesignProblem;
export type StatisticalReportProblem = PopulationSamplingFrameProblem | StudyDesignProblem | SamplingErrorProblem;
export type CoordinateFigureProofProblem = import('./coordinate-proof-problems.ts').CoordinateFigureProofProblem;
export type CoordinateLineProblem = import('./coordinate-proof-problems.ts').CoordinateLineProblem;
export type CircleSimilarityProblem = import('./circle-theorem-problems.ts').CircleSimilarityProblem;
export type CircleTheoremProblem = import('./circle-theorem-problems.ts').CircleTheoremProblem;
export type EuclideanTheoremRelationsProblem = import('./euclidean-theorem-relations.ts').EuclideanTheoremRelationsProblem;
export type EuclideanTheoremProofProblem = CoordinateLineProblem | TriangleMotionProofProblem | PlaneAngleTheoremProblem | PythagoreanProofProblem | TriangleTrigonometricProblem | CircleSimilarityProblem | CircleTheoremProblem | EuclideanTheoremRelationsProblem | RightTriangleRatioProblem;
export type PythagoreanProofProblem = import('./geometry-problems.ts').PythagoreanProofProblem;
export type PythagoreanLengthProblem = import('./geometry-problems.ts').PythagoreanLengthProblem;
export type CurvedSolidVolumeProblem = import('./geometry-problems.ts').CurvedSolidVolumeProblem;
export type CurvedSolidSurfaceProblem = import('./curved-solid-surface-problems.ts').CurvedSolidSurfaceProblem;
export type PyramidVolumeProblem = import('./pyramid-volume-problems.ts').PyramidVolumeProblem;
export type VolumeFormulaProblem = PrismVolumeFormulaProblem | CurvedSolidVolumeProblem;
export type FunctionCorrespondencesProblem = import('./functions-and-bivariate-statistics.ts').FunctionCorrespondencesProblem;
export type SymbolicFunctionFeatureGraphProblem = import('./function-feature-graph-problems.ts').SymbolicFunctionFeatureGraphProblem;
export type PairedFunctionRelationsProblem = import('./functions-and-bivariate-statistics.ts').PairedFunctionRelationsProblem;
export type FunctionGraphsProblem = import('./functions-and-bivariate-statistics.ts').FunctionGraphsProblem;
export type EverydayFunctionRecordsProblem = import('./everyday-function-record-problems.ts').EverydayFunctionRecordsProblem;
export type BivariateModelObservationProblem = import('./functions-and-bivariate-statistics.ts').BivariateModelObservationProblem;
export type BivariateResidualAssessmentProblem = import('./functions-and-bivariate-statistics.ts').BivariateResidualAssessmentProblem;
export type QualitativeBivariateMeasurementProblem = import('./functions-and-bivariate-statistics.ts').QualitativeBivariateMeasurementProblem;
export type BivariateCategoricalDataProblem = import('./functions-and-bivariate-statistics.ts').BivariateCategoricalDataProblem;
export type BivariateRelativeFrequencyTableProblem = Readonly<{table: BivariateCategoricalDataProblem}>;

export type SlopeTriangleProblem = import('./equations-and-slope.ts').SlopeTriangleProblem;
export type SingleVariableAffineProblem = import('./equations-and-slope.ts').SingleVariableAffineProblem;
export type PlanarLinearSystemProblem = import('./equations-and-slope.ts').PlanarLinearSystemProblem;
export type PlanarInequalityProblem = import('./planar-inequality-problems.ts').PlanarInequalityProblem;
export type FunctionIntersectionProblem = import('./function-intersection-problems.ts').FunctionIntersectionProblem;
export type EquationMethodConstraintsProblem = import('./equation-method-problems.ts').EquationMethodConstraintsProblem;
export type CombinedFunctionProblem = import('./combined-function-problems.ts').CombinedFunctionProblem;
export type TransformedFunctionProblem = import('./transformed-function-problems.ts').TransformedFunctionProblem;
export type MatrixEntrywiseProblem = import('./matrix-problems.ts').MatrixEntrywiseProblem;
export type MatrixProductLawProblem = import('./matrix-law-problems.ts').MatrixProductLawProblem;
export type MatrixSpecialElementsProblem = import('./matrix-special-element-problems.ts').MatrixSpecialElementsProblem;
export type MatrixScalarProblem = import('./matrix-problems.ts').MatrixScalarProblem;
export type MatrixIndexedProblem = import('./matrix-problems.ts').MatrixIndexedProblem;

export type RealNumberCharacterizationProblem = import('./real-number-problems.ts').RealNumberCharacterizationProblem;

export type NumericalExponentIdentityProblem = import('./real-number-problems.ts').NumericalExponentIdentityProblem;
export type ElementaryRadicalProblem = import('./real-number-problems.ts').ElementaryRadicalProblem;
export type IrrationalRationalBoundsProblem = import('./real-number-problems.ts').IrrationalRationalBoundsProblem;
export type ScientificNotationQuantitiesProblem = import('./scientific-notation-problems.ts').ScientificNotationQuantitiesProblem;
export type ScientificNotationArithmeticProblem = import('./scientific-notation-problems.ts').ScientificNotationArithmeticProblem;
export type ScientificMeasurementProblem = import('./scientific-notation-problems.ts').ScientificMeasurementProblem;
export type DimensionedQuantityModelProblem = import('./dimensioned-quantity-problems.ts').DimensionedQuantityModelProblem;
export type OperationalQuantityContextProblem = import('./operational-quantity-problems.ts').OperationalQuantityContextProblem;
export type MeasurementReportingLimitProblem = import('./measurement-reporting-problems.ts').MeasurementReportingLimitProblem;

export type RealRationalPowerProblem = import('./real-number-problems.ts').RealRationalPowerProblem;
export type RealNumberOperationProofProblem = import('./real-number-problems.ts').RealNumberOperationProofProblem;
export type QuantitativeDisplayProblem = import('./quantitative-display-problems.ts').QuantitativeDisplayProblem;
type RationalInverseRelationProblem = import('./rational-inverse-relation.ts').RationalInverseRelationProblem;
type RepeatedUnitModelProblem = import('./repeated-unit-model.ts').RepeatedUnitModelProblem;
type MixedPlaneFigureProblem = import('./mixed-plane-figure.ts').MixedPlaneFigureProblem;
type MixedSolidAssemblyProblem = import('./mixed-solid-assembly.ts').MixedSolidAssemblyProblem;

export type FiniteChoiceProductProblem = import('./finite-choice-product.ts').FiniteChoiceProductProblem;
export type NumberSystemBoundaryProblem = import('./number-system-boundary.ts').NumberSystemBoundaryProblem;
export type RepeatedChanceRunsProblem = import('./repeated-chance-runs.ts').RepeatedChanceRunsProblem;
export type SurveyPlanningProblem = import('./survey-planning.ts').SurveyPlanningProblem;

/** Observations are retained in collection order, including repeated values. */
export type ObservationRecordProblem = Readonly<{
    kind: 'observation-record';
    context: string;
    variable: string;
    observations: readonly string[];
}>;

/** A whole-object count and a proper part of one measured unit in the same context. */
export type WholeAndFractionQuantityProblem = Readonly<{
    kind: 'whole-and-fraction-quantity';
    context: 'planting' | 'decorating' | 'baking';
    count: number;
    usedParts: number;
    equalParts: number;
}>;

/** Exact prime factors of a composite, with repeated entries for multiplicity. */
export type PrimeFactorizationProblem = Readonly<{
    kind: 'prime-factorization';
    composite: number;
    factors: readonly number[];
}>;

export type RationalPartialCalculationProblem = Readonly<{
    kind: 'rational-partial-calculation';
    operands: readonly [SignedRational, SignedRational];
    parts: readonly [SignedRational, SignedRational];
    result: SignedRational;
}> & (
    | Readonly<{operation: 'addition' | 'subtraction'; intermediate: SignedRational}>
    | Readonly<{operation: 'multiplication' | 'division'; partialResults: readonly [SignedRational, SignedRational]}>
);
export type PolynomialOperationProblem = import('./polynomial-operation-problems.ts').PolynomialOperationProblem;
export type PolynomialFormsProblem = import('./polynomial-form-problems.ts').PolynomialFormsProblem;
export type BinomialExpansionProblem = import('./binomial-expansion-problems.ts').BinomialExpansionProblem;
export type ExponentialFunctionFormsProblem = import('./exponential-function-form-problems.ts').ExponentialFunctionFormsProblem;
export type StructuralExpressionRewriteProblem = AlgebraExpressionEquivalenceProblem | PolynomialFormsProblem;
export type EquationSystemTransformationProblem = import('./equation-system-transformation-problems.ts').EquationSystemTransformationProblem;
export type ContextualConstraintProblem = import('./contextual-constraint-problems.ts').ContextualConstraintProblem;
export type IndexedSequenceProblem = import('./indexed-sequence-problems.ts').IndexedSequenceProblem;
export type GrowthModelProblem = import('./growth-model-problems.ts').GrowthModelProblem;
export type ScaledVectorProblem = import('./scaled-vector-problems.ts').ScaledVectorProblem;
export type GeometricVectorPairProblem = import('./geometric-vector-pair-problems.ts').GeometricVectorPairProblem;
export type GeometricVectorQuantityProblem = import('./vector-quantity-problems.ts').GeometricVectorQuantityProblem;
export type AppliedVectorQuantityProblem = import('./vector-quantity-problems.ts').AppliedVectorQuantityProblem;
export type MatrixProductProblem = import('./matrix-product-problems.ts').MatrixProductProblem;
export type PlaneMatrixMapProblem = import('./plane-matrix-map-problems.ts').PlaneMatrixMapProblem;
export type RightTriangleRatioProblem = import('./right-triangle-ratio-problems.ts').RightTriangleRatioProblem;
export type ComplexConjugateProblem = import('./complex-conjugate-problems.ts').ComplexConjugateProblem;
export type TriangleTrigonometricProblem = import('./triangle-trigonometric-problems.ts').TriangleTrigonometricProblem;
export type GeometricDesignProblem = import('./geometric-design-problems.ts').GeometricDesignProblem;
export type GeometricIdealizationProblem = import('./geometric-idealization-problems.ts').GeometricIdealizationProblem;
export type SinusoidalModelProblem = import('./sinusoidal-model-problems.ts').SinusoidalModelProblem;
export type FiniteEventWeightsProblem = import('./finite-event-weights.ts').FiniteEventWeightsProblem;
export type TwoEventProbabilityProblem = import('./two-event-probability-problems.ts').TwoEventProbabilityProblem;
export type EventSetDescriptionProblem = import('./two-event-probability-problems.ts').EventSetDescriptionProblem;
export type EventSubsetProblem = CompoundEventIdentificationProblem | EventSetDescriptionProblem;
export type ComparativeDistributionProblem = import('./descriptive-distribution-problems.ts').ComparativeDistributionProblem;
export type FittedNormalDistributionProblem = import('./descriptive-distribution-problems.ts').FittedNormalDistributionProblem;
export type FiniteRandomVariableProblem = import('./random-variable-problems.ts').FiniteRandomVariableProblem;
export type DecisionPayoffProblem = import('./random-variable-problems.ts').DecisionPayoffProblem;
export type FairAllocationProblem = import('./random-variable-problems.ts').FairAllocationProblem;
export type FiniteExpectationProblem = FiniteRandomVariableProblem | DecisionPayoffProblem;
export type CirclePerimeterRefinementProblem = import('./solid-volume-argument-problems.ts').CirclePerimeterRefinementProblem;
export type SolidVolumeArgumentProblem = import('./solid-volume-argument-problems.ts').SolidVolumeArgumentProblem;
export type RevolutionProblem = import('./solid-volume-argument-problems.ts').RevolutionProblem;
export type SpatialDensityProblem = import('./spatial-density-problems.ts').SpatialDensityProblem;
export type EventualGrowthProblem = import('./eventual-growth-problems.ts').EventualGrowthProblem;
export type PairedIntervalRatesProblem = import('./paired-interval-rates.ts').PairedIntervalRatesProblem;
export type FunctionIntervalRateProblem = import('./function-interval-rate-problems.ts').FunctionIntervalRateProblem;
export type AffineSolutionSetProblem = import('./affine-solution-set-problems.ts').AffineSolutionSetProblem;
export type ContextualAffineQuadraticEquationProblem = import('./contextual-solution-problems.ts').ContextualAffineQuadraticEquationProblem;
export type ContextualInequalityProblem = import('./contextual-solution-problems.ts').ContextualInequalityProblem;
export type ContextualEquationProblem = ContextualAffineQuadraticEquationProblem | RestrictedDomainEquationProblem | GrowthModelProblem;
export type ContextualQuadraticFormProblem = import('./contextual-quadratic-form-problems.ts').ContextualQuadraticFormProblem;
export type ContextualFunctionGraphProblem = import('./contextual-function-graph-problems.ts').ContextualFunctionGraphProblem;
export type EverydayQuantityRuleProblem = import('./everyday-quantity-rules.ts').EverydayQuantityRuleProblem;
export type PlaneSimilarityDecisionProblem = import('./plane-classification-problems.ts').PlaneSimilarityDecisionProblem;
export type TrigonometricIdentityProblem = import('./trigonometric-identity-problems.ts').TrigonometricIdentityProblem;
export type UnitCircleProblem = import('./unit-circle-problems.ts').UnitCircleProblem;
export type GrowthRuleConstructionProblem = GrowthModelProblem | SignedAffineQuantityProblem | IndexedSequenceProblem;
export type LiteralFormulaProblem = import('./literal-formula-problems.ts').LiteralFormulaProblem;
export type PolynomialDivisionProblem = import('./polynomial-division-problems.ts').PolynomialDivisionProblem;
export type RationalExpressionOperationProblem = import('./rational-expression-operation-problems.ts').RationalExpressionOperationProblem;
export type RestrictedDomainEquationProblem = import('./restricted-domain-equation-problems.ts').RestrictedDomainEquationProblem;
export type QuadraticRationalContextProblem = import('./quadratic-rational-context-problems.ts').QuadraticRationalContextProblem;
export type ContextualQuantityEquationProblem = QuadraticRationalContextProblem | GrowthModelProblem;
export type ContextFunctionCalculationStepsProblem = AlgebraCovariationProblem | QuadraticRationalContextProblem;
export type ExponentialLogarithmProblem = import('./exponential-logarithm-problems.ts').ExponentialLogarithmProblem;
export type SquareMatrixInvertibilityProblem = import('./square-matrix-problems.ts').SquareMatrixInvertibilityProblem;
export type MatrixLinearSystemsProblem = import('./matrix-linear-system-problems.ts').MatrixLinearSystemsProblem;
export type ScaledAlgebraRelationProblem = AlgebraCovariationProblem | SignedAffineQuantityProblem | QuadraticRationalContextProblem | GrowthModelProblem;

export type QuadraticFeatureRecordsProblem = import('./quadratic-feature-records.ts').QuadraticFeatureRecordsProblem;
export type QuadraticEquationProblem = import('./quadratic-equation-problems.ts').QuadraticEquationProblem;
export type InvertibleFunctionProblem = import('./invertible-function-problems.ts').InvertibleFunctionProblem;
export type TrigonometricBranchProblem = import('./trigonometric-branch-problems.ts').TrigonometricBranchProblem;
export type TrigonometricModelEquationProblem = import('./trigonometric-model-problems.ts').TrigonometricModelEquationProblem;
export type CalculatorExpressionProblem = ExponentialLogarithmProblem | TrigonometricModelEquationProblem;
export type InverseBranchProblem = InvertibleFunctionProblem | TrigonometricBranchProblem;
export type ComplexPolynomialIdentityProblem = import('./complex-polynomial-identity-problems.ts').ComplexPolynomialIdentityProblem;
export type ComplexNumberStructureProblem = import('./complex-number-problems.ts').ComplexNumberStructureProblem;
export type EuclideanConstructionProblem = import('./euclidean-construction-problems.ts').EuclideanConstructionProblem;
export type ComplexArithmeticProblem = import('./complex-number-problems.ts').ComplexArithmeticProblem;
export type ComplexPlaneCoordinateProblem = import('./complex-plane-problems.ts').ComplexPlaneCoordinateProblem;
export type ComplexPlaneOperationProblem = import('./complex-plane-problems.ts').ComplexPlaneOperationProblem;
export type ComplexPlaneSegmentProblem = import('./complex-plane-problems.ts').ComplexPlaneSegmentProblem;

export type ProportionalDependencePairProblem = import('./proportional-dependence-pair.ts').ProportionalDependencePairProblem;
export type FixedProductQuantityProblem = import('./fixed-product-quantity.ts').FixedProductQuantityProblem;
export type PracticalFunctionAssignmentProblem = import('./practical-function-assignment.ts').PracticalFunctionAssignmentProblem;

export type TheoremConstructionProblem = import('./theorem-construction.ts').TheoremConstructionProblem;
export type CategorySharesProblem = import('./category-shares.ts').CategorySharesProblem;
export type DatedObservationsProblem = import('./dated-observations.ts').DatedObservationsProblem;

export type ChartSourceRangeProblem = import('./chart-source-range.ts').ChartSourceRangeProblem;
export type EverydayChanceCaseProblem = import('./everyday-chance-case.ts').EverydayChanceCaseProblem;
export type RationalRootBoundaryProblem = import('./rational-root-boundary.ts').RationalRootBoundaryProblem;

export type PairedEncounterProblem = import('./paired-encounter.ts').PairedEncounterProblem;
export type VariableSequenceProblem = import('./variable-sequence.ts').VariableSequenceProblem;
export type NonlinearContextRuleProblem = import('./nonlinear-context-rule.ts').NonlinearContextRuleProblem;
export type DecimalAlgorithmTraceProblem = import('./decimal-algorithm-trace.ts').DecimalAlgorithmTraceProblem;
export type PowerRootMethodTraceProblem = import('./power-root-method-trace.ts').PowerRootMethodTraceProblem;
export type ContextualFunctionWorkspaceProblem = import('./contextual-function-workspace.ts').ContextualFunctionWorkspaceProblem;
export type UnshiftedSineModelProblem = import('./contextual-function-workspace.ts').UnshiftedSineModelProblem;

export type QuadraticEquationMethodConstraintsProblem = import('./equation-method-problems.ts').QuadraticEquationMethodConstraintsProblem;
export type EquationMethodChoiceProblem = EquationMethodConstraintsProblem | QuadraticEquationMethodConstraintsProblem;
export type RatioConstructionProblem = import('./ratio-construction-constraints.ts').RatioConstructionProblem;

export type GeometricDesignRelationProblem = import('./geometric-design-relations.ts').GeometricDesignRelationProblem;

export type LocusIntersectionConstraintsProblem = import('./locus-intersection-constraints.ts').LocusIntersectionConstraintsProblem;
export type DisplayChoiceProblem = import('./statistical-display-decisions.ts').DisplayChoiceProblem;
export type ReportedRiskGraphicProblem = import('./statistical-display-decisions.ts').ReportedRiskGraphicProblem;
export type TwoStageExperimentProblem = import('./two-stage-experiments.ts').TwoStageExperimentProblem;
export type SpatialVectorProblem = import('./spatial-vector-configurations.ts').SpatialVectorProblem;
export type IntegralRegionProblem = import('./integral-region-boundaries.ts').IntegralRegionProblem;

export type CalculusRefinementsProblem = import('./calculus-refinement-problems.ts').CalculusRefinementsProblem;
export type RateAccumulationProblem = import('./rate-accumulation-problems.ts').RateAccumulationProblem;

export type NaturalExponentialInverseProblem = import('./natural-exponential-inverse.ts').NaturalExponentialInverseProblem;

export type StagedMatrixProcessProblem = import('./staged-matrix-process.ts').StagedMatrixProcessProblem;
export type FiniteStateTransitionProblem = import('./finite-state-transition.ts').FiniteStateTransitionProblem;
export type FunctionLocalRateProblem = import('./function-local-rate-problems.ts').FunctionLocalRateProblem;
export type SpatialDistanceProblem = import('./spatial-affine-objects.ts').SpatialDistanceProblem;
export type CoordinateFrameProblem = import('./vector-coordinate-models.ts').CoordinateFrameProblem;
export type VectorDependenceProblem = import('./vector-coordinate-models.ts').VectorDependenceProblem;
export type VectorBoundedFigureProblem = import('./vector-bounded-figures.ts').VectorBoundedFigureProblem;
export type AffineGeometricEquationProblem = import('./affine-geometric-objects.ts').AffineGeometricEquationProblem;
export type AffineObjectPairProblem = import('./affine-object-pairs.ts').AffineObjectPairProblem;

export type MeasurementBenchmarkProblem = import('./measurement-benchmarks.ts').MeasurementBenchmarkProblem;

export type DerivativeExpressionProblem = import('./derivative-expression-problems.ts').DerivativeExpressionProblem;
export type DerivativeBehaviorProblem = import('./derivative-behavior-problems.ts').DerivativeBehaviorProblem;
export type FunctionDerivativeGraphProblem = import('./function-derivative-graph-problems.ts').FunctionDerivativeGraphProblem;
export type ElementaryPrimitiveProblem = import('./elementary-primitive-problems.ts').ElementaryPrimitiveProblem;
export type BinomialCountProblem = import('./binomial-counts.ts').BinomialCountProblem;
export type BinomialSampleProblem = import('./binomial-samples.ts').BinomialSampleProblem;
export type HypothesisTestReport = import('./hypothesis-test-report.ts').HypothesisTestReport;
export type ContrastingRandomVariablesProblem = import('./contrasting-random-variables.ts').ContrastingRandomVariablesProblem;
export type MeasurementUnitChoiceProblem = import('./measurement-unit-choice.ts').MeasurementUnitChoiceProblem;

export interface ViewTypeMap {
    'elementary-derivative': DerivativeExpressionProblem;
    'derivative-linearity': DerivativeExpressionProblem;
    'differentiate-product': DerivativeExpressionProblem;
    'differentiate-composition': DerivativeExpressionProblem;
    'derivative-monotonicity': DerivativeBehaviorProblem;
    'derivative-local-extrema': DerivativeBehaviorProblem;
    'closed-interval-extrema': DerivativeBehaviorProblem;
    'sketch-derivative-graph': FunctionDerivativeGraphProblem;
    'sketch-primitive-graph': FunctionDerivativeGraphProblem;
    'antiderivative-family': ElementaryPrimitiveProblem;
    'integral-via-primitive': ElementaryPrimitiveProblem;
    'reciprocal-log-primitive': ElementaryPrimitiveProblem;
    'binomial-model-choice': BinomialCountProblem;
    'binomial-event-probability': BinomialCountProblem;
    'binomial-count-summaries': BinomialCountProblem;
    'normal-approximation-conditions': BinomialCountProblem;
    'justify-binomial-estimate': BinomialSampleProblem;
    'binomial-interval-precision': BinomialSampleProblem;
    'interpret-test-decision': HypothesisTestReport;
    'explain-test-errors': HypothesisTestReport;
    'classify-random-variables': ContrastingRandomVariablesProblem;
    'measure-unit-choice': MeasurementUnitChoiceProblem;
    'measure-unit-representative': MeasurementBenchmarkProblem;
    'measure-benchmark-plausibility': MeasurementBenchmarkProblem;
    'matrix-process-composition': StagedMatrixProcessProblem;
    'matrix-process-reversal': StagedMatrixProcessProblem;
    'matrix-power-prediction': FiniteStateTransitionProblem;
    'limiting-matrix-interpretation': FiniteStateTransitionProblem;
    'invariant-distribution-interpretation': FiniteStateTransitionProblem;
    'graph-tangent-slope': FunctionLocalRateProblem;
    'instantaneous-rate-calculation': FunctionLocalRateProblem;
    'instantaneous-rate-meaning': FunctionLocalRateProblem;
    'variable-rate-rule': FunctionLocalRateProblem;
    'variable-rate-meaning': FunctionLocalRateProblem;
    'local-linear-meaning': FunctionLocalRateProblem;
    'projection-distance-compute': SpatialDistanceProblem;
    'shortest-separation-justify': SpatialDistanceProblem;
    'assign-cartesian-frame': CoordinateFrameProblem;
    'classify-vector-dependence': VectorDependenceProblem;
    'recover-vertex-by-vectors': VectorBoundedFigureProblem;
    'verify-edge-relations': VectorBoundedFigureProblem;
    'write-line-parametrization': AffineGeometricEquationProblem;
    'write-plane-equation': AffineGeometricEquationProblem;
    'classify-affine-positions': AffineObjectPairProblem;
    'apply-natural-exponential-inverse-laws': NaturalExponentialInverseProblem;
    'measure-conversion-mixed-units': MeasurementConversionValuesProblem;
    'real-line-completeness-explanation': RealNumberCharacterizationProblem;
    'draw-oblique-projection': DimensionedSolidModelProblem;
    'read-oblique-drawing': DimensionedSolidModelProblem;
    'contextual-quadratic-spread': NumericalDataProblem;
    'discrete-score-spread': FiniteRandomVariableProblem;
    'difference-quotient-limit': CalculusRefinementsProblem;
    'rectangle-sum-limit': CalculusRefinementsProblem;
    'stock-from-rate': RateAccumulationProblem;
    'meaning-of-accumulation': RateAccumulationProblem;
    'geometric-fundamental-theorem': RateAccumulationProblem;
    'geometry-locus-solvability': LocusIntersectionConstraintsProblem;
    'contextual-quartiles': NumericalDataProblem;
    'study-protocol': SurveyPlanningProblem;
    'read-distribution-plot': NumericalDataProblem;
    'justify-chart-choice': DisplayChoiceProblem;
    'risk-graphic-interpretation': ReportedRiskGraphicProblem;
    'interpret-trial-estimate': ChanceFrequencyEstimateProblem;
    'joint-event-visual': TwoStageExperimentProblem;
    'joint-event-tool': TwoStageExperimentProblem;
    'recognize-conditional-event': TwoStageExperimentProblem;
    'condition-filter-preview': TwoStageExperimentProblem;
    'reverse-tree-conditioning': TwoStageExperimentProblem;
    'elimination-algorithm-explanation': PlanarLinearSystemProblem;
    'displacement-length-compute': SpatialVectorProblem;
    'spatial-angle-compute': SpatialVectorProblem;
    'interpret-dot-product': SpatialVectorProblem;
    'area-between-curves': IntegralRegionProblem;
    'x-axis-revolution-volume': IntegralRegionProblem;
    'semicircle-angle-calculation': CircleTheoremProblem;
    'symmetry-map-justification': PlaneTransformationProblem;
    'line-position-argument': PlaneAngleTheoremProblem;
    'geometry-context-decision': GeometricDesignRelationProblem;
    'linear-system-trials': PlanarLinearSystemProblem;
    'linear-system-method-choice': PlanarLinearSystemProblem;
    'real-quadratic-solution-count': QuadraticEquationProblem;
    'construct-with-right-triangle-ratio': RatioConstructionProblem;
    'function-model-tool-solution': ContextualFunctionWorkspaceProblem;
    'sine-model-workspace': UnshiftedSineModelProblem;
    'paired-event-count': PairedEncounterProblem;
    'symbolic-sequence-extension': VariableSequenceProblem;
    'curved-surface-calculation': CurvedSolidSurfaceProblem;
    'right-triangle-ratio-measure': RightTriangleRatioProblem;
    'grouped-quantity-product': QuadraticRationalContextProblem;
    'contextual-product-rewrite': QuadraticRationalContextProblem;
    'function-change-sheet': FunctionIntervalRateProblem;
    'nonlinear-situation-invention': NonlinearContextRuleProblem;
    'decimal-step-review': DecimalAlgorithmTraceProblem;
    'power-root-method-choice': PowerRootMethodTraceProblem;
    'power-root-method-steps': PowerRootMethodTraceProblem;
    'power-root-method-review': PowerRootMethodTraceProblem;
    'spreadsheet-root-iteration': PowerRootMethodTraceProblem;
    'everyday-event-description': EverydayChanceCaseProblem;
    'reported-risk-description': EverydayChanceCaseProblem;
    'irrational-root-counterexample': RationalRootBoundaryProblem;
    'chart-settings-preview': ChartSourceRangeProblem;
    'construct-with-pythagoras': TheoremConstructionProblem;
    'construct-with-similarity': TheoremConstructionProblem;
    'pie-chart-draw': CategorySharesProblem;
    'pie-chart-read': CategorySharesProblem;
    'time-series-draw': DatedObservationsProblem;
    'time-series-read': DatedObservationsProblem;
    'dilation-image-drawing': PlaneTransformationProblem;
    'coordinate-image-commands': PlaneTransformationProblem;
    'solid-from-net': PolyhedralNetProblem;
    'algebra-contextual-expression-rewrite': AlgebraScoreContextProblem;
    'linked-percentage-sheet': MultistepPercentProblem;
    'scale-plan-construction': ScaleDrawingReproductionProblem;
    'proportional-dependence-classification': ProportionalDependencePairProblem;
    'inverse-proportion-value': FixedProductQuantityProblem;
    'inverse-proportion-model': FixedProductQuantityProblem;
    'practical-model-sheet': PracticalFunctionAssignmentProblem;
    'measure-fraction-interpretation': FractionalUnitPartsProblem;
    'operations-method-comparison': ArithmeticMethodPairProblem;
    'euclidean-construction-drawing': EuclideanConstructionProblem;
    'imaginary-unit-definition': ComplexNumberStructureProblem;
    'complex-standard-form': ComplexNumberStructureProblem;
    'complex-arithmetic-calculation': ComplexArithmeticProblem;
    'complex-plane-point-plot': ComplexPlaneCoordinateProblem;
    'complex-form-equivalence-explanation': ComplexPlaneCoordinateProblem;
    'complex-plane-operation-construction': ComplexPlaneOperationProblem;
    'complex-plane-operation-calculation': ComplexPlaneOperationProblem;
    'complex-plane-segment-calculation': ComplexPlaneSegmentProblem;
    'complex-conjugate-calculation': ComplexConjugateProblem;
    'complex-polynomial-identity-rewrite': ComplexPolynomialIdentityProblem;
    'fundamental-theorem-statement': ComplexPolynomialIdentityProblem;
    'invertible-function-preimage': InverseBranchProblem;
    'function-write-inverse': InverseBranchProblem;
    'function-verify-inverse': InverseBranchProblem;
    'function-read-inverse': InverseBranchProblem;
    'function-restrict-domain': InverseBranchProblem;
    'trigonometric-inverse-construction': InverseBranchProblem;
    'quadratic-form-property-reveal': QuadraticEquationProblem;
    'quadratic-square-form': QuadraticEquationProblem;
    'quadratic-formula-derivation': QuadraticEquationProblem;
    'quadratic-method-solve': QuadraticEquationProblem;
    'quadratic-root-classification': QuadraticEquationProblem;
    'quadratic-complex-roots': QuadraticEquationProblem;
    'quadratic-root-theorem-proof': QuadraticEquationProblem;
    'system-replacement-proof': EquationSystemTransformationProblem;
    'contextual-constraint-formalization': ContextualConstraintProblem;
    'contextual-constraint-viability': ContextualConstraintProblem;
    'sequence-rule-writing': IndexedSequenceProblem;
    'sequence-convert-rule': IndexedSequenceProblem;
    'sequence-context-model': IndexedSequenceProblem;
    'sequence-function-domain': IndexedSequenceProblem;
    'finite-geometric-sum-derivation': IndexedSequenceProblem;
    'finite-geometric-sum-application': IndexedSequenceProblem;
    'equal-interval-growth-proof': GrowthModelProblem;
    'growth-situation-classification': GrowthModelProblem;
    'growth-parameter-interpretation': GrowthModelProblem;
    'growth-rule-construction': GrowthRuleConstructionProblem;
    'scaled-vector-draw': ScaledVectorProblem;
    'scaled-vector-components': ScaledVectorProblem;
    'scaled-vector-magnitude': ScaledVectorProblem;
    'scaled-vector-direction': ScaledVectorProblem;
    'vector-combination-draw': GeometricVectorPairProblem;
    'vector-sum-length-generalize': GeometricVectorPairProblem;
    'vector-polar-resultant-compute': GeometricVectorPairProblem;
    'vector-subtraction-inverse-explain': GeometricVectorPairProblem;
    'vector-quantity-classify': GeometricVectorQuantityProblem;
    'vector-directed-segment-draw': GeometricVectorQuantityProblem;
    'vector-symbol-write': GeometricVectorQuantityProblem;
    'displacement-components-compute': GeometricVectorQuantityProblem;
    'applied-vector-model-solve': AppliedVectorQuantityProblem;
    'matrix-product-compute': MatrixProductProblem;
    'matrix-vector-map-explain': MatrixProductProblem;
    'matrix-plane-image-draw': PlaneMatrixMapProblem;
    'matrix-plane-area-interpret': PlaneMatrixMapProblem;
    'right-triangle-ratio-definition': RightTriangleRatioProblem;
    'right-triangle-ratio-explanation': RightTriangleRatioProblem;
    'complementary-angle-calculation': RightTriangleRatioProblem;
    'applied-right-triangle-solve': RightTriangleRatioProblem;
    'special-triangle-value-derivation': RightTriangleRatioProblem;
    'triangle-sine-area-derivation': TriangleTrigonometricProblem;
    'triangle-law-problem': TriangleTrigonometricProblem;
    'feasible-geometric-design': GeometricDesignProblem;
    'optimal-geometric-design': GeometricDesignProblem;
    'geometric-model-choice': GeometricIdealizationProblem;
    'sinusoidal-model-selection': SinusoidalModelProblem;
    'event-independence-product-test': TwoEventProbabilityProblem;
    'conditional-probability-ratio-explanation': TwoEventProbabilityProblem;
    'conditional-independence-interpretation': TwoEventProbabilityProblem;
    'event-subset-description': EventSubsetProblem;
    'distribution-summary-comparison': ComparativeDistributionProblem;
    'distribution-comparison-interpretation': ComparativeDistributionProblem;
    'normal-parameter-fitting': FittedNormalDistributionProblem;
    'normal-model-applicability': FittedNormalDistributionProblem;
    'normal-area-percentages': FittedNormalDistributionProblem;
    'random-variable-definition': FiniteRandomVariableProblem;
    'probability-distribution-graph': FiniteRandomVariableProblem;
    'finite-expectation-calculation': FiniteExpectationProblem;
    'expectation-interpretation': FiniteRandomVariableProblem;
    'discrete-distribution-construction': FiniteRandomVariableProblem;
    'expected-strategy-comparison': DecisionPayoffProblem;
    'probability-decision-judgment': DecisionPayoffProblem;
    'fair-decision-procedure': FairAllocationProblem;
    'circle-circumference-derivation': CirclePerimeterRefinementProblem;
    'solid-volume-formula-derivation': SolidVolumeArgumentProblem;
    'solid-revolution-identification': RevolutionProblem;
    'spatial-density-model': SpatialDensityProblem;
    'eventual-growth-comparison': EventualGrowthProblem;
    'compare-changing-rates': PairedIntervalRatesProblem;
    'function-average-rate-calculation': FunctionIntervalRateProblem;
    'function-average-rate-interpretation': FunctionIntervalRateProblem;
    'function-graph-rate-estimation': FunctionIntervalRateProblem;
    'parameterized-linear-equation-solve': AffineSolutionSetProblem;
    'affine-inequality-solve': AffineSolutionSetProblem;
    'algebra-equation-model-solve-interpret': ContextualEquationProblem;
    'algebra-inequality-model-solve-interpret': ContextualInequalityProblem;
    'quadratic-form-interpretation': ContextualQuadraticFormProblem;
    'contextual-function-feature-interpretation': ContextualFunctionGraphProblem;
    'contextual-function-feature-sketch': ContextualFunctionGraphProblem;
    'plane-similarity-decision': PlaneSimilarityDecisionProblem;
    'trigonometric-identity-proof': TrigonometricIdentityProblem;
    'trigonometric-identity-application': TrigonometricIdentityProblem;
    'function-value-evaluation': FunctionGraphsProblem;
    'function-notation-context': FunctionGraphsProblem;
    'function-domain-interpretation': FunctionGraphsProblem;
    'function-parity-classification': FunctionGraphsProblem;
    'everyday-event-explanation': TwoEventProbabilityProblem;
    'conditional-outcome-fraction': TwoEventProbabilityProblem;
    'compound-event-rule-application': TwoEventProbabilityProblem;
    'unit-circle-radian-interpretation': UnitCircleProblem;
    'unit-circle-extension-explanation': UnitCircleProblem;
    'unit-circle-angle-reduction': UnitCircleProblem;
    'unit-circle-property-explanation': UnitCircleProblem;
    'formula-subject-rearrangement': LiteralFormulaProblem;
    'polynomial-identity-proof': PolynomialFormsProblem;
    'polynomial-identity-consequence': PolynomialFormsProblem;
    'algebra-identify-structural-rewrite': StructuralExpressionRewriteProblem;
    'exponential-form-interpretation': ExponentialFunctionFormsProblem;
    'binomial-expansion-interpretation': BinomialExpansionProblem;
    'binomial-expansion-execution': BinomialExpansionProblem;
    'factored-polynomial-zeros': PolynomialFormsProblem;
    'symbolic-function-graphing': PolynomialFormsProblem;
    'sinusoidal-function-graphing': SinusoidalModelProblem;
    'polynomial-operation-calculation': PolynomialOperationProblem;
    'polynomial-remainder-factor-explanation': PolynomialDivisionProblem;
    'polynomial-remainder-evaluation': PolynomialDivisionProblem;
    'polynomial-factor-test': PolynomialDivisionProblem;
    'polynomial-division-rewrite': PolynomialDivisionProblem;
    'rational-expression-calculation': RationalExpressionOperationProblem;
    'rational-expression-closure-explanation': RationalExpressionOperationProblem;
    'restricted-equation-solve': RestrictedDomainEquationProblem;
    'extraneous-solution-example': RestrictedDomainEquationProblem;
    'polynomial-closure-explanation': PolynomialOperationProblem;
    'display-scale-choice': QuantitativeDisplayProblem;
    'display-scale-interpretation': QuantitativeDisplayProblem;
    'display-reference-choice': QuantitativeDisplayProblem;
    'rational-exponent-definition-explanation': RealRationalPowerProblem;
    'radical-rational-power-rewrite': RealRationalPowerProblem;
    'number-operation-result-proof': RealNumberOperationProofProblem;
    'numerical-power-law-rewrite': NumericalExponentIdentityProblem;
    'radical-equation-solution-notation': ElementaryRadicalProblem;
    'perfect-power-root-evaluation': ElementaryRadicalProblem;
    'root-index-explanation': ElementaryRadicalProblem;
    'irrational-bound-comparison': IrrationalRationalBoundsProblem;
    'irrational-numberline-positioning': IrrationalRationalBoundsProblem;
    'irrational-expression-estimation': IrrationalRationalBoundsProblem;
    'scientific-magnitude-estimation': ScientificNotationQuantitiesProblem;
    'scientific-magnitude-factor': ScientificNotationQuantitiesProblem;
    'scientific-calculator-interpretation': ScientificNotationQuantitiesProblem;
    'scientific-context-form-choice': ScientificNotationQuantitiesProblem;
    'numbers-counts-and-parts': WholeAndFractionQuantityProblem;
    'numbers-prime-factorization': PrimeFactorizationProblem;
    'numbers-extension-counterexample': NumberSystemBoundaryProblem;
    'rational-partial-step-explanation': RationalPartialCalculationProblem;
    'rational-undo-explanation': RationalInverseRelationProblem;
    'rational-undo-input': RationalInverseRelationProblem;
    'measure-repeated-unit-story': RepeatedUnitModelProblem;
    'measure-mixed-area': MixedPlaneFigureProblem;
    'measure-mixed-boundary': MixedPlaneFigureProblem;
    'mixed-solid-volume': MixedSolidAssemblyProblem;
    'mixed-solid-surface': MixedSolidAssemblyProblem;
    'rational-difference-story': RationalBinaryCalculationProblem;
    'simple-interest-explanation': MultistepPercentProblem;
    'percent-bar-explanation': PercentQuantityProblem;
    'scientific-notation-calculation': ScientificNotationArithmeticProblem;
    'scientific-measurement-unit-selection': ScientificMeasurementProblem;
    'quantity-unit-chain': DimensionedQuantityModelProblem;
    'model-quantity-definition': OperationalQuantityContextProblem;
    'formula-unit-assignment': DimensionedQuantityModelProblem;
    'formula-unit-meaning': DimensionedQuantityModelProblem;
    'measurement-precision-choice': MeasurementReportingLimitProblem;
    'irrational-number-classification': RealNumberCharacterizationProblem;
    'real-decimal-expansion-explanation': RealNumberCharacterizationProblem;
    'constant-slope-triangle-explanation': SlopeTriangleProblem;
    'origin-line-equation-derivation': SlopeTriangleProblem;
    'intercept-line-equation-derivation': SlopeTriangleProblem;
    'equation-solution-count-construction': SingleVariableAffineProblem;
    'equation-solution-count-reduction': SingleVariableAffineProblem;
    'equation-step-explanation': SingleVariableAffineProblem;
    'equation-method-justification': SingleVariableAffineProblem;
    'rational-affine-equation-solve': SingleVariableAffineProblem;
    'linear-system-intersection-explanation': PlanarLinearSystemProblem;
    'inequality-solution-region-graph': PlanarInequalityProblem;
    'function-intersection-explanation': FunctionIntersectionProblem;
    'equation-trials': FunctionIntersectionProblem;
    'equation-intersections': FunctionIntersectionProblem;
    'equation-method-choice': EquationMethodChoiceProblem;
    'affine-equation-tool-steps': SingleVariableAffineProblem;
    'function-equality-approximation': FunctionIntersectionProblem;
    'function-arithmetic-model': CombinedFunctionProblem;
    'function-composition-model': CombinedFunctionProblem;
    'function-transformation-effect': TransformedFunctionProblem;
    'function-transformation-parameter': TransformedFunctionProblem;
    'function-transform-case-investigation': TransformedFunctionProblem;
    'matrix-entrywise-compute': MatrixEntrywiseProblem;
    'matrix-product-order-refute': MatrixProductLawProblem;
    'matrix-product-law-explain': MatrixProductLawProblem;
    'matrix-special-element-explain': MatrixSpecialElementsProblem;
    'scaled-matrix-compute': MatrixScalarProblem;
    'matrix-data-encode': MatrixIndexedProblem;
    'matrix-data-update': MatrixIndexedProblem;
    'linear-system-algebraic-solve': PlanarLinearSystemProblem;
    'linear-system-graphical-estimate': PlanarLinearSystemProblem;
    'linear-system-inspection': PlanarLinearSystemProblem;
    'linear-system-model-solve': PlanarLinearSystemProblem;
    'linear-system-model-solve-story': PlanarLinearSystemProblem;
    'triangle-criterion-solve': TriangleCriteriaProblem;
    'triangle-criterion-proof': TriangleCriteriaProblem;
    'triangle-correspondence-explanation': TriangleSimilarityCorrespondenceProblem;
    'plane-isometry-classification': PlaneMapMetricProblem;
    'polygon-symmetry-description': PolygonSymmetryProblem;
    'plane-transformation-experiment': PlaneTransformationProblem;
    'plane-transformation-criterion': PlaneTransformationProblem;
    'plane-transformation-sequence': PlaneTransformationProblem;
    'plane-map-representation': PlaneTransformationProblem;
    'plane-map-function-explanation': PlanePointFunctionProblem;
    'rigid-motion-image-drawing': PlaneTransformationProblem;
    'rigid-motion-image-correspondence': PlaneTransformationProblem;
    'solid-motion-prediction': SolidRigidMotionProblem;
    'rigid-motion-image-prediction': PlaneTransformationProblem;
    'shape-predict-motion': PlaneGridMotionProblem;
    'shape-draw-mirror-image': PlaneGridMotionProblem;
    'shape-resize-on-grid': PlaneGridResizingProblem;
    'plane-transformation-decision': PlaneTransformationProblem;
    'rigid-motion-definition': PlaneTransformationProblem;
    'plane-transformation-coordinate-effects': PlaneTransformationProblem;
    'plane-angle-informal-argument': PlaneAngleTheoremProblem;
    'sample-inference-explanation': SampleParameterEstimateProblem;
    'model-consistency-judgment': ModelReferenceProblem;
    'statistical-report-critique': StatisticalReportProblem;
    'simulated-margin-construction': SamplingErrorProblem;
    'treatment-outcome-comparison': RandomizedTreatmentProblem;
    'treatment-randomization-test': RandomizedTreatmentProblem;
    'study-case-classification': StudyDesignProblem;
    'study-randomization-explanation': StudyDesignProblem;
    'coordinate-figure-proof': CoordinateFigureProofProblem;
    'slope-criterion-application': CoordinateLineProblem;
    'euclidean-theorem-proof': EuclideanTheoremProofProblem;
    'circle-relationship-description': CircleTheoremProblem;
    'pythagorean-proof-explanation': PythagoreanProofProblem;
    'pythagorean-hypotenuse': PythagoreanLengthProblem;
    'pythagorean-leg': PythagoreanLengthProblem;
    'pythagorean-hypotenuse-story': PythagoreanLengthProblem;
    'pythagorean-leg-story': PythagoreanLengthProblem;
    'pythagorean-coordinate-distance': PythagoreanLengthProblem;
    'curved-solid-volume-formula-recall': CurvedSolidVolumeProblem;
    'curved-solid-volume-inversion': CurvedSolidVolumeProblem;
    'curved-solid-volume-inversion-story': CurvedSolidVolumeProblem;
    'pyramid-volume-inversion': PyramidVolumeProblem;
    'pyramid-volume-inversion-story': PyramidVolumeProblem;
    'pyramid-volume-calculation': PyramidVolumeProblem;
    'function-rule-classification': FunctionCorrespondencesProblem;
    'function-notation-reading': FunctionCorrespondencesProblem;
    'function-notation-writing': FunctionCorrespondencesProblem;
    'function-domain-range-identification': FunctionCorrespondencesProblem;
    'function-graph-correspondence': FunctionCorrespondencesProblem;
    'function-graph-equation-membership': FunctionCorrespondencesProblem;
    'quadratic-rule-recovery': QuadraticFeatureRecordsProblem;
    'quadratic-feature-correspondence': QuadraticFeatureRecordsProblem;
    'function-feature-graph-construction': SymbolicFunctionFeatureGraphProblem;
    'proportional-rate-comparison': PairedFunctionRelationsProblem;
    'function-property-comparison': PairedFunctionRelationsProblem;
    'represented-function-family-comparison': FunctionFamilyComparisonProblem;
    'affine-rule-graph-interpretation': FunctionGraphsProblem;
    'nonlinear-function-example': FunctionGraphsProblem;
    'function-graph-description': FunctionGraphsProblem;
    'function-record-description': EverydayFunctionRecordsProblem;
    'function-record-construction': EverydayFunctionRecordsProblem;
    'function-record-transfer': EverydayFunctionRecordsProblem;
    'function-qualitative-sketch': FunctionGraphsProblem;
    'scatter-plot-construction': BivariateModelObservationProblem;
    'scatter-plot-association-interpretation': QualitativeBivariateMeasurementProblem;
    'linear-model-applicability': BivariateModelObservationProblem;
    'scatter-plot-line-fit': BivariateModelObservationProblem;
    'scatter-plot-fit-assessment': BivariateResidualAssessmentProblem;
    'residual-plot-fit-assessment': BivariateResidualAssessmentProblem;
    'bivariate-model-prediction': BivariateModelObservationProblem;
    'fit-function-to-data': BivariateModelObservationProblem;
    'technology-correlation-computation': BivariateModelObservationProblem;
    'linear-correlation-interpretation': BivariateModelObservationProblem;
    'bivariate-parameter-interpretation': BivariateModelObservationProblem;
    'two-way-table-construction': BivariateCategoricalDataProblem;
    'two-way-table-interpretation': BivariateCategoricalDataProblem;
    'two-way-relative-frequency-interpretation': BivariateRelativeFrequencyTableProblem;
    'conditional-association-interpretation': BivariateCategoricalDataProblem;
    'rational-decimal-periodicity-explanation': RationalDecimalExpansionProblem;
    'repeating-decimal-to-fraction': RationalDecimalExpansionProblem;
    'geometry-scene-naming': GeometricSceneFeaturesProblem;
    'geometry-scene-relations': GeometricSceneFeaturesProblem;
    'polygon-area-composition': PolygonAreaDissectionProblem;
    'measure-digital-procedure': DigitalMeasurementSceneProblem;
    'polygon-area-composition-story': PolygonAreaDissectionProblem;
    'polygon-area-decomposition': PolygonAreaDecompositionProblem;
    'polygon-area-decomposition-story': PolygonAreaDecompositionStoryProblem;
    'algebra-dependent-equation-model': DependentEquationCovariationProblem;
    'contextual-quantity-equation': ContextualQuantityEquationProblem;
    'contextual-joint-quantity-equation': ContextualConstraintProblem;
    'context-function-calculation-steps': ContextFunctionCalculationStepsProblem;
    'explain-exponential-log-inverse': ExponentialLogarithmProblem;
    'solve-exponential-log-inverse': ExponentialLogarithmProblem;
    'exponential-model-exact-solution': ExponentialLogarithmProblem;
    'calculator-expression-evaluation': CalculatorExpressionProblem;
    'trigonometric-equation-solving': TrigonometricModelEquationProblem;
    'trigonometric-solution-interpretation': TrigonometricModelEquationProblem;
    'matrix-invertibility-infer': SquareMatrixInvertibilityProblem;
    'matrix-inverse-computation': SquareMatrixInvertibilityProblem;
    'linear-system-matrix-form': MatrixLinearSystemsProblem;
    'inverse-system-solve': MatrixLinearSystemsProblem;
    'proportionality-constant-identification': DirectProportionCovariationProblem;
    'algebra-covariation-interpretation': AlgebraCovariationProblem;
    'everyday-dependence-roles': EverydayQuantityRuleProblem;
    'everyday-dependence-explanation': EverydayQuantityRuleProblem;
    'paired-table-explanation': EverydayQuantityRuleProblem;
    'everyday-quantity-problem': EverydayQuantityRuleProblem;
    'algebra-relation-scaled-graph': ScaledAlgebraRelationProblem;
    'signed-affine-model-construction': SignedAffineQuantityProblem;
    'affine-parameter-determination': SignedAffineQuantityProblem;
    'affine-parameter-determination-from-pairs': SignedAffineQuantityProblem;
    'affine-parameter-interpretation': SignedAffineQuantityProblem;
    'affine-parameter-crosswalk': SignedAffineQuantityProblem;
    'affine-context-prediction': SignedAffineQuantityProblem;
    'affine-context-inversion': SignedAffineQuantityProblem;
    'affine-situation-invention': SignedAffineQuantityProblem;
    'symbolic-affine-parameter-interpretation': SignedAffineQuantityProblem;
    'algebra-proportional-graph-interpretation': DirectProportionCovariationProblem;
    'proportional-line-graphing': SignedProportionalLineProblem;
    'proportional-unit-rate-slope': SignedProportionalLineProblem;
    'proportional-relationship-classification': ProportionalityClassificationProblem;
    'algebra-covariation-table-graph': AlgebraCovariationProblem;
    'algebra-variable-interpretation': AlgebraVariableUseProblem;
    'algebra-variable-role-use': AlgebraVariableUseProblem;
    'algebra-variable-role-example': AlgebraVariableUseProblem;
    'algebra-substitution-check': AlgebraicStatementProblem;
    'algebra-solution-meaning': AlgebraicStatementProblem;
    'algebra-equation-model-solve': AlgebraicEquationProblem;
    'algebra-two-step-equation-solve': AlgebraicEquationProblem;
    'algebra-arithmetic-method-comparison': AlgebraicEquationProblem;
    'algebra-inequality-numberline': AlgebraicInequalityProblem;
    'algebra-inequality-model-solve': AlgebraicInequalityProblem;
    'algebra-inequality-context-interpretation': AlgebraicInequalityProblem;
    'algebra-inequality-infinite-solutions': AlgebraicInequalityProblem;
    'algebra-inequality-model': AlgebraicInequalityProblem;
    'algebra-equivalent-expression-generate': AlgebraExpressionEquivalenceProblem;
    'algebra-equivalent-form-interpretation': AlgebraScoreContextProblem;
    'algebra-expression-equivalence-judge': AlgebraExpressionEquivalenceProblem;
    'numerical-power-expression-evaluate': NumericalPowerExpressionProblem;
    'power-factor-explanation': NumericalPowerExpressionProblem;
    'numerical-power-expression-write': NumericalPowerExpressionSyntaxProblem;
    'algebra-expression-write': AlgebraicExpressionProblem;
    'algebra-expression-parts': AlgebraicExpressionProblem;
    'algebra-contextual-part-interpretation': ContextualExpressionPartProblem;
    'algebra-subexpression-interpretation': AlgebraicExpressionProblem;
    'algebra-expression-evaluate': AlgebraicExpressionProblem;
    'algebra-formula-evaluate': AlgebraicExpressionProblem;
    'algebra-expression-model': AlgebraicExpressionProblem;
    'measure-ratio-conversion': MeasurementRatioRelationProblem;
    'measure-unit-composition': UnitDimensionRelationProblem;
    'percent-of-quantity': PercentQuantityProblem;
    'percent-whole-inversion': PercentQuantityProblem;
    'ratio-language': RatioRelationProblem;
    'unit-rate-language': UnitRateRelationProblem;
    'unit-rate-problem': UnitRateRelationProblem;
    'multistep-ratio-problem': MultistepRatioProblem;
    'multistep-percent-problem': MultistepPercentProblem;
    'fractional-unit-rate-computation': UnitRateRelationProblem;
    'ratio-coordinate-plotting': RatioTableProblem;
    'ratio-table-construction': RatioTableProblem;
    'ratio-table-missing-values': RatioTableProblem;
    'ratio-table-comparison': RatioTableComparisonProblem;
    'operations-vertical': ArithmeticProblem;
    'operations-vertical-inversion': ArithmeticProblem;
    'operations-grouping-write': NumericalExpressionStructureProblem;
    'operations-grouping-evaluate': NumericalExpressionProblem;
    'operations-numerical-expression-write': NumericalExpressionStructureProblem;
    'operations-numerical-expression-interpretation': NumericalExpressionStructureProblem;
    'operations-standard-algorithm': StandardAlgorithmProblem;
    'operations-standard-algorithm-explanation': StandardAlgorithmProblem;
    'operations-known-fact-derivation': KnownFactDerivationProblem;
    'operations-known-fact-inversion': KnownFactDerivationProblem;
    'operations-scaled-facts': ScaledArithmeticFactProblem;
    'operations-add-subtract-strategy-understanding': IntegerAddSubtractStrategyProblem;
    'operations-additive-fact-inversion': IntegerFlexibleStrategyProblem;
    'operations-adaptive-strategy': ArithmeticAdaptiveStrategyProblem;
    'operations-counting-on-operation-derivation': AdditionCountingOnProblem;
    'operations-counting-back-operation-derivation': SubtractionCountingBackProblem;
    'operations-multiplicative-comparison': MultiplicativeComparisonProblem;
    'operations-multiplicative-comparison-word-problem': MultiplicativeComparisonProblem;
    'operations-multiplication-area-model': MultiDigitMultiplicationProblem;
    'operations-partial-products-explanation': MultiDigitMultiplicationProblem;
    'operations-dividend-partition-explanation': DividendPartitioningProblem;
    'operations-multiplication-standard-algorithm': StandardMultiplicationProblem;
    'operations-multiplication-standard-algorithm-explanation': StandardMultiplicationProblem;
    'operations-written-algorithm-choice': WrittenAlgorithmChoiceProblem;
    'operations-division-area-model': MultiDigitDivisionProblem;
    'operations-division-standard-algorithm': StandardDivisionProblem;
    'operations-decimal-standard-add-subtract': DecimalStandardAddSubtractProblem;
    'operations-decimal-standard-multiplication': DecimalStandardMultiplicationProblem;
    'operations-decimal-standard-division': DecimalDivisionWorkProblem;
    'decimal-method-selection': DecimalMethodComparisonProblem;
    'rational-decimal-classification': RationalDecimalExpansionProblem;
    'operations-full-common-factor': FullCommonFactorDistributionProblem;
    'numbers-greatest-common-factor': CommonFactorMultipleProblem;
    'numbers-least-common-multiple': CommonFactorMultipleProblem;
    'numbers-contextual-zero': SignedRationalContextProblem;
    'numbers-signed-context-interpretation': SignedRationalContextProblem;
    'numbers-signed-context-formalization': SignedRationalContextProblem;
    'numbers-double-opposite': RationalOppositeRelationProblem;
    'numbers-opposite-locations': RationalOppositeRelationProblem;
    'opposite-quantity-story': RationalOppositeRelationProblem;
    'rational-inverse-demonstration': RationalOppositeRelationProblem;
    'rational-directed-sum-explanation': RationalLineRelationProblem;
    'subtraction-as-inverse-explanation': RationalLineRelationProblem;
    'rational-operation-context-interpretation': RationalOperationContextProblem;
    'rational-distance-rule-explanation': RationalLineRelationProblem;
    'rational-distance-context-problem': RationalLineRelationProblem;
    'rational-property-strategy': RationalPropertyRelationProblem;
    'rational-multistep-strategy-story': RationalPropertyRelationProblem;
    'signed-product-rule-derivation': SignedDistributiveProductProblem;
    'integer-quotient-domain-explanation': IntegerQuotientRelationProblem;
    'quotient-sign-explanation': IntegerQuotientRelationProblem;
    'numbers-zero-opposite': RationalOppositeRelationProblem;
    'coordinate-quadrant-interpretation': CoordinatePointsProblem;
    'coordinate-sign-reflection': CoordinateReflectionRelationProblem;
    'coordinate-point-plotting': CoordinatePointsProblem;
    'coordinate-point-reading': CoordinatePointsProblem;
    'numbers-rational-line-positioning': RationalNumberlineValuesProblem;
    'numbers-locate-whole': WholeNumberIntervalProblem;
    'numbers-rational-line-reading': RationalNumberlineValuesProblem;
    'numbers-inequality-line-interpretation': RationalOrderRelationProblem;
    'numbers-contextual-order-explanation': RationalOrderContextProblem;
    'numbers-contextual-order-writing': RationalOrderContextProblem;
    'numbers-absolute-value-distance': RationalMagnitudeRelationProblem;
    'numbers-contextual-absolute-value': RationalMagnitudeContextProblem;
    'numbers-order-versus-magnitude': RationalMagnitudeContextProblem;
    'coordinate-axis-distance': CoordinateAxisDistanceProblem;
    'coordinate-axis-distance-story': CoordinateAxisDistanceProblem;
    'coordinate-problem-plotting': CoordinateRouteProblem;
    'coordinate-problem-story': CoordinateRouteProblem;
    'coordinate-polygon-construction': CoordinatePolygonProblem;
    'coordinate-segment-division': DirectedSegmentRatioProblem;
    'coordinate-polygon-measurement': CoordinatePolygonMeasuresProblem;
    'coordinate-polygon-construction-story': CoordinatePolygonProblem;
    'coordinate-polygon-side-length': CoordinatePolygonProblem;
    'coordinate-polygon-side-length-story': CoordinatePolygonProblem;
    'numbers-factors-multiples': FactorPairsOrMultipleTestProblem;
    'numbers-prime-classification': PrimeClassificationProblem;
    'numbers-composite-classification': CompositeClassificationProblem;
    'operations-boxes': ArithmeticProblem;
    'operations-boxes-inversion': ArithmeticProblem;
    'operations-equal-addends-equation': ArithmeticPairProblem;
    'operations-representation': ArithmeticPairProblem;
    'operations-word-problem': ArithmeticProblem;
    'operations-word-problem-inversion': ArithmeticProblem;
    'operations-word-problem-within-100': ArithmeticWordProblemWithin100;
    'operations-word-problem-within-100-inversion': ArithmeticPairProblem;
    'operations-story-step-meaning': ArithmeticWordProblemTwoStep;
    'operations-unscaffolded-story': ArithmeticWordProblemTwoStep;
    'operations-word-problem-remainder-interpretation': ArithmeticWordProblemInterpretedRemainder;
    'operations-word-problem-equation-formalization': ArithmeticWordProblemLetterEquation;
    'operations-word-problem-reasoning': ArithmeticWordProblemRounding;
    'operations-properties': ArithmeticPropertyProblem;
    'operations-properties-explanation': ArithmeticPropertyProblem;
    'operations-property-identification': ArithmeticPropertyProblem;
    'operations-simplify-by-property': ArithmeticPropertyProblem;
    'operations-decompose': ArithmeticDecomposeProblem;
    'operations-equation-judgment': EquationJudgmentProblem;
    'equal-value-expression-writing': EqualValueExpressionProblem;
    'equal-value-term-replacement': EqualValueExpressionProblem;
    'operations-additive-meaning': AdditiveChangeProblem;
    'operations-error-repair': ArithmeticErrorRepairProblem;
    'operations-inverse-check': ArithmeticInverseCheckProblem;
    'operations-answer-reasonableness': AnswerReasonablenessProblem;
    'rational-result-review': RationalBinaryCalculationProblem;
    'rational-mathematical-problem': RationalBinaryCalculationProblem;
    'rational-context-problem': RationalBinaryCalculationProblem;
    'rational-form-choice': RationalFormCalculationProblem;
    'rational-tool-choice': RationalToolCalculationProblem;
    'operations-pattern-table': ArithmeticOperationTablePatternProblem;
    'operations-pattern-explanation': ArithmeticRecurrencePatternProblem;
    'operations-pattern-feature-explanation': ArithmeticRecurrencePatternProblem;
    'operations-pattern-feature-table': ArithmeticRecurrencePatternProblem;
    'operations-pattern-generation-practice': ArithmeticRecurrencePatternProblem;
    'operations-pattern-generation-table': ArithmeticRecurrencePatternProblem;
    'operations-pattern-rule-description': ArithmeticRecurrencePatternProblem;
    'operations-pattern-correspondence': ArithmeticPairedPatternProblem;
    'operations-pattern-correspondence-explanation': ArithmeticPairedPatternProblem;
    'operations-paired-pattern-generation': ArithmeticPairedPatternProblem;
    'coordinate-plot-pattern-pairs': CoordinatePatternPairsProblem;
    'coordinate-form-pattern-pairs': CoordinatePatternPairsProblem;
    'coordinate-system-specification': CoordinateSystemProblem;
    'coordinate-components-interpretation': CoordinateSystemProblem;
    'coordinate-context-plotting': ContextualCoordinateProblem;
    'coordinate-context-interpretation': ContextualCoordinateProblem;
    'numbers-rounding-line': IntegerRoundingProblem;
    'operations-rounding-choice': ContextualRoundingProblem;
    'numbers-rounding-justification': ContextualRoundingProblem;
    'operations-contextual-estimate': ContextualRoundingEstimateProblem;
    'numbers-decimal-rounding-line': DecimalRoundingProblem;
    'numbers-fraction-line': FractionNumberLineProblem;
    'numbers-fraction-line-classification': ProperFractionUnitScalingProblem;
    'numbers-fraction-line-formalization': FractionEquivalenceProblem;
    'numbers-fraction-line-explanation': FractionEquivalenceProblem;
    'operations-number-array-total': NumberArrayProblem;
    'operations-number-array-equation-formalization': NumberArrayProblem;
    'operations-number-array-interpretation': NumberArrayProblem;
    'operations-equal-groups': EqualGroupsCollectionProblem;
    'operations-number-line-representation': WholeNumberLengthProblem;
    'operations-number-line-arithmetic': ArithmeticPairProblem;
    'place-value-compose-teen': PlaceValueTeenProblem;
    'place-value-decompose-teen': PlaceValueTeenProblem;
    'place-value-make-ten': PlaceValueMakeTenProblem;
    'place-value-tens-bundles': PlaceValueTensBundlesProblem;
    'place-value-hundreds-bundles': PlaceValueHundredsBundlesProblem;
    'place-value-hundreds-bundles-explanation': PlaceValueHundredsBundlesProblem;
    'place-value-expanded-form': PlaceValueExpandedProblem;
    'place-value-representation-explanation': WholeNumberRepresentationsProblem;
    'place-value-arithmetic-model': PlaceValueArithmeticProblem;
    'place-value-arithmetic-written-method': PlaceValueArithmeticProblem;
    'place-value-arithmetic-explanation': PlaceValueArithmeticProblem;
    'place-value-scaling': PlaceValueScalingProblem;
    'place-value-scaling-explanation': PlaceValueScalingProblem;
    'numbers-decimal-place-value-scaling': DecimalAdjacentPlaceScalingProblem;
    'numbers-power-ten-zero-pattern-explanation': WholeNumberPowerTenScalingProblem;
    'numbers-power-ten-decimal-pattern-explanation': DecimalPowerTenScalingProblem;
    'numbers-power-ten-exponent-notation': PowerTenNotationProblem;
    'numbers-decimal-numeral-reading': DecimalReadingRelationProblem;
    'numbers-decimal-numeral-writing': DecimalWritingProblem;
    'numbers-decimal-name-writing': DecimalWritingProblem;
    'numbers-decimal-expanded-form': DecimalPlaceValueExpandedProblem;
    'numbers-decimal-place-comparison': DecimalPlaceComparisonProblem;
    'operations-decimal-addition-subtraction-method': DecimalAddSubtractProblem;
    'operations-decimal-multiplication-method': DecimalMultiplicationProblem;
    'operations-decimal-division-method': DecimalDivisionProblem;

    'counting-objects-simple': CountingEnumerationProblem;
    'counting-objects-one-to-one': CountingEnumerationProblem;
    'counting-objects-cardinality': CountingEnumerationProblem;
    'counting-objects-count-out': CountingSelectionProblem;
    'counting-objects-parity': ParityGroupingProblem;
    'counting-inc-dec': CountingSmallOffsetProblem;
    'symbolic-number-neighbors': CountingOneOffsetProblem;
    'counting-ten-more-less': CountingTenOffsetProblem;
    'counting-hundred-more-less': CountingHundredOffsetProblem;
    'counting-number-sequence': CountingSequenceProblem;
    'counting-conservation': CountingTotalProblem;
    'sorting-classify-count': CountingClassifyCountProblem;
    'sorting-classify-sort': CountingClassifySortProblem;
    'sorting-classify-order': CountingClassifySortProblem;

    'measure-length-integer': MeasurementStandardProblem;
    'measure-length-integer-drawing': MeasurementStandardProblem;
    'measure-length-decimal': MeasurementStandardProblem;
    'measure-length-decimal-drawing': MeasurementStandardProblem;
    'measure-select-tool': MeasurementToolSelectionProblem;
    'measure-setup-choice': MeasurementSetupProblem;
    'measure-source-extraction': ContextualMeasurementSourceProblem;
    'measure-method-fitness': ContextualMeasurementSourceProblem;
    'measure-outcome-judgment': ContextualMeasurementSourceProblem;
    'measure-laser-reading': LaserDistanceObservationProblem;
    'measure-unit-scale-relation': GenericUnitCountRelationProblem;
    'measure-classify-units': StandardUnitCategoryProblem;
    'measure-conversion-derivation': MeasurementConversionProblem;
    'measure-conversion-to-smaller': UnitEquivalenceProblem;
    'measure-conversion-bidirectional': MeasurementConversionValuesProblem;
    'measure-conversion-table': UnitEquivalenceSequenceProblem;
    'measure-conversion-problems': MeasurementConversionStoryProblem;
    'measure-length-estimate': MeasurementEstimateProblem;
    'measure-length-difference': MeasurementLengthDifferenceProblem;
    'measure-attributes': MeasurementAttributeProblem;
    'measure-compare': MeasurementCompareProblem;
    'measure-mediated-comparison': MediatedLengthComparisonProblem;
    'measure-order': MeasurementOrderProblem;
    'measure-quantity-compare': MeasuredQuantitySetProblem;
    'measure-quantity-order': MeasuredQuantitySetProblem;
    'measure-approximate-result': ApproximateMeasurementStoryProblem;
    'measure-result-plausibility': ApproximateMeasurementStoryProblem;

    'numbers-compare': ComparisonProblem;
    'numbers-compare-matching': ComparisonProblem;
    'numbers-compare-counting': ComparisonProblem;
    'numbers-place-value-comparison': ComparisonProblem;

    'numbers-order': OrderingProblem;
    'numbers-write-stroke': WritingProblem;
    'numbers-write-standard': WritingProblem;
    'numbers-write-count': WritingProblem;
    'numbers-read-standard': WritingProblem;
    'numbers-write-name': WritingProblem;
    'time-analog': TimeProblem;
    'time-analog-construction': TimeProblem;
    'time-digital': TimeProblem;
    'time-digital-construction': TimeProblem;
    'time-elapsed': ElapsedTimeProblem;
    'time-interval-word-problem': TimeIntervalWordProblem;
    'measure-liquid-volume': LiquidVolumeMeasurementProblem;
    'measure-mass': MassMeasurementProblem;
    'measure-liquid-volume-estimate': LiquidVolumeEstimateProblem;
    'measure-mass-estimate': MassEstimateProblem;
    'measurement-word-problem': ArithmeticPairProblem;
    'currency-word-problem': CurrencyArithmeticProblem;
    'measurement-data-table': MeasurementDataProblem;
    'measurement-line-plot': MeasurementDataProblem;
    'measurement-line-plot-arithmetic': MeasurementExtremaProblem;
    'measurement-line-plot-problems': MeasurementLinePlotFractionProblem;
    'volume-unit-cube-specification': UnitCubeVolumeProblem;
    'volume-packing-interpretation': UnitCubeVolumeProblem;
    'volume-unit-cube-count': UnitCubeVolumeProblem;
    'compare-cube-volumes': UnitCubeVolumePairProblem;
    'volume-packing-product-explanation': RectangularPrismVolumeProblem;
    'volume-fractional-packing-count': RectangularPrismVolumeProblem;
    'volume-product-model': RectangularPrismVolumeProblem;
    'volume-formula-execution': VolumeFormulaProblem;
    'volume-formula-story': VolumeFormulaProblem;
    'cylinder-surface-unrolling': CurvedSolidSurfaceProblem;
    'volume-additivity-explanation': CompositePrismVolumeProblem;
    'volume-composite-execution': CompositePrismVolumeProblem;
    'volume-composite-story': CompositePrismVolumeProblem;
    'volume-composite-decomposition': CompositeVolumeDecompositionProblem;
    'volume-composite-decomposition-story': CompositeVolumeDecompositionProblem;
    'composite-surface-area': CompositePrismSurfaceProblem;
    'composite-surface-area-story': CompositePrismSurfaceProblem;
    'measurement-word-problem-same-unit': MeasurementWordProblem;
    'measurement-context-solution': MeasurementWordProblem;
    'measurement-number-line': MeasurementNumberLineProblem;
    'data-picture-graph': StatisticalGraphProblem;
    'category-table-construction': StatisticalGraphProblem;
    'category-table-lookup': StatisticalGraphProblem;
    'digital-frequency-display': StatisticalGraphProblem;
    'bar-category-difference': StatisticalGraphProblem;
    'category-conclusion': StatisticalGraphProblem;
    'bar-baseline-critique': QuantitativeDisplayProblem;
    'media-chart-critique': QuantitativeDisplayProblem;
    'data-bar-graph': StatisticalGraphProblem;
    'data-bar-graph-arithmetic': StatisticalGraphProblem;
    'data-bar-graph-classification': StatisticalGraphProblem;
    'data-bar-graph-interpretation': StatisticalGraphProblem;
    'data-picture-graph-arithmetic': StatisticalGraphProblem;
    'data-picture-graph-classification': StatisticalGraphProblem;
    'data-picture-graph-interpretation': StatisticalGraphProblem;
    'compound-probability-explanation': CompoundProbabilityProblem;
    'compound-sample-space': CompoundTrialEnumerationProblem;
    'compound-event-identification': EventSubsetProblem;
    'compound-simulation-design': CompoundSimulationDesignProblem;
    'simulation-run-decision': RepeatedChanceRunsProblem;
    'trial-count-interpretation': RepeatedChanceRunsProblem;
    'compound-simulation-estimate': CompoundSimulationEstimateProblem;
    'event-likelihood-interpretation': ChanceLikelihoodInterpretationProblem;
    'event-chance-vocabulary': ChanceLikelihoodInterpretationProblem;
    'event-likelihood-order': ChanceLikelihoodOrderProblem;
    'frequency-probability-estimate': ChanceFrequencyEstimateProblem;
    'observed-chance-estimate': ChanceFrequencyEstimateProblem;
    'observed-chance-comparison': ChanceFrequencyEstimateProblem;
    'probability-frequency-prediction': ChanceModelFrequencyProblem;
    'uniform-model-construction': UniformChanceModelProblem;
    'simple-event-sum': FiniteEventWeightsProblem;
    'probability-formula': FiniteEventWeightsProblem;
    'uniform-event-probability': UniformChanceEventProbabilityProblem;
    'empirical-model-construction': ChanceModelFrequencyProblem;
    'probability-model-agreement': ChanceModelFrequencyProblem;
    'probability-model-discrepancy': ChanceModelFrequencyProblem;
    'sample-population-explanation': SamplePopulationObservationProblem;
    'sample-representativeness': PopulationSamplingFrameProblem;
    'random-sampling-explanation': SimpleRandomRosterProblem;
    'sample-population-inference': SampleParameterEstimateProblem;
    'repeated-sample-estimates': RepeatedSamplingEstimateProblem;
    'distribution-overlap': DistributionOverlapProblem;
    'comparative-population-inference': IndependentPopulationComparisonProblem;

    'shape-naming': ShapeNamingProblem;
    'shape-position': ShapePositionProblem;
    'shape-predict-parts': ShapeDissectionSceneProblem;
    'shape-tile-model': PlaneModelPartsProblem;
    'shape-examine-model': ShapeModelDissectionProblem;
    'landmark-location': LandmarkLayoutProblem;
    'landmark-route': LandmarkLayoutProblem;
    'shape-env-shapes': ShapeEnvShapesProblem;
    'shape-classify-dim': ShapeClassifyDimProblem;
    'shape-compare-attributes': ShapeCompareAttributesProblem;
    'shape-classify-attributes': ShapeAttributeClassificationProblem;
    'shape-inherited-attributes': ShapeCategoryHierarchyProblem;
    'shape-hierarchy-classification': ShapeCategoryHierarchyProblem;
    'shape-line-symmetry-drawing': ShapeLineSymmetryProblem;
    'shape-line-symmetry-identification': ShapeLineSymmetryProblem;
    'shape-explain-reflection-symmetry': ShapeLineSymmetryProblem;
    'shape-same-attribute': ShapeSameAttributeProblem;
    'shape-build-shape': ShapePolygonDefinitionProblem;
    'shape-build-from-count': ShapeAttributeCountSpecificationProblem;
    'shape-build-from-parts': ShapeEdgeCompositionProblem;
    'shape-build-solid-model': SolidModelPartsProblem;
    'assemble-specified-solid': DimensionedSolidModelProblem;
    'identify-model-solid': DimensionedSolidModelProblem;
    'shape-compose-shapes': ShapeCompositionChoiceProblem;
    'shape-compose-shapes-construction': ShapeAssemblyProblem;
    'shape-partition-equal': ShapePartitionProblem;
    'shape-partition-fraction-interpretation': ShapeFractionRegionProblem;
    'shape-partition-share-comparison': ShapeUnitShareComparisonProblem;
    'shape-partition-share-name': ShapePartitionProblem;
    'shape-partition-unit-fraction': ShapePartitionProblem;
    'shape-partition-whole-composition': ShapePartitionProblem;
    'shape-patterns': ShapePatternProblem;
    'shape-patterns-explanation': ShapePatternProblem;
    'shape-patterns-identification': ShapePatternProblem;
    'shape-pattern-rule-choice': ShapePatternProblem;
    'shape-pattern-rule-description': ShapePatternProblem;
    'shape-identify-pattern-motion': MotifTransformationProblem;
    'shape-describe-pattern-motion': MotifTransformationProblem;
    'shape-equal-square-count': EqualSquarePartitionProblem;
    'shape-equal-square-count-story': EqualSquarePartitionProblem;
    'shape-square-array-partition': EqualSquarePartitionProblem;
    'shape-square-array': UnitSquareGridProblem;
    'shape-square-array-interpretation': UnitSquareGridProblem;
    'shape-square-array-inversion': UnitSquareGridProblem;
    'shape-square-array-story': UnitSquareGridProblem;
    'shape-square-array-understanding': UnitSquareGridProblem;
    'shape-rectangle-area': RectangleAreaProblem;
    'scale-drawing-calculation': ScaleDrawingCalculationProblem;
    'scale-drawing-reproduction': ScaleDrawingReproductionProblem;
    'solid-section-description': SolidPlaneSectionProblem;
    'spatial-section-description': SpatialSectionProblem;
    'match-building-view': CubeBuildingPlanProblem;
    'shape-rectangle-area-story': RectangleAreaProblem;
    'shape-rectangle-area-inversion': RectangleAreaProblem;
    'area-distributive-model': AreaDecompositionProblem;
    'area-rectilinear-decomposition': AreaDecompositionProblem;
    'geometry-perimeter': GeometryPerimeterProblem;
    'geometry-perimeter-inversion': GeometryPerimeterProblem;
    'area-perimeter-comparison': AreaPerimeterRelationProblem;
    'area-perimeter-construction': AreaPerimeterRelationProblem;
    'shape-partition-equivalence': ShapePartitionEquivalenceProblem;
    'geometry-angle-concepts': AngleArcFractionProblem;
    'geometry-angle-one-degree-derivation': AngleUnitPartitionProblem;
    'geometry-angle-degree-iteration': AngleUnitIterationProblem;
    'geometry-protractor': AngleMeasurementProblem;
    'classify-angle-opening': AngleMeasurementProblem;
    'triangle-dual-classification': TriangleSideAngleAttributesProblem;
    'quadrilateral-side-classification': QuadrilateralSideRelationsProblem;
    'classify-solid-properties': SolidFamilyAttributesProblem;
    'geometry-angle-drawing': AngleMeasurementProblem;
    'geometry-angle-arithmetic': AngleArithmeticProblem;
    'geometry-angle-arithmetic-execution': AngleArithmeticProblem;
    'geometry-angle-arithmetic-inversion': AngleArithmeticProblem;
    'angle-relation-equation-solve': AngleEquationConfigurationProblem;
    'triangle-determination-classification': ConstrainedTriangleClassificationProblem;
    'circle-formula-recall': CircleSingleMeasureProblem;
    'circle-measure-calculation': CircleSingleMeasureProblem;
    'circle-measure-inversion': CircleSingleMeasureProblem;
    'circle-area-circumference-derivation': CircleAreaCircumferenceProblem;
    'arc-similarity-explanation': ArcSectorMeasuresProblem;
    'conic-equation-derivation': CoordinateConicRelationsProblem;
    'circle-equation-parameter-recovery': CoordinateConicRelationsProblem;
    'mixed-system-algebraic-solve': MixedSystemProblem;
    'two-way-table-independence-test': BivariateCategoricalDataProblem;
    'two-way-table-conditional-estimate': BivariateCategoricalDataProblem;
    'counting-based-event-probability': CombinatorialEventSelectionsProblem;
    'selection-count-problem': CombinatorialEventSelectionsProblem;
    'mixed-system-graphical-solve': MixedSystemProblem;
    'equation-graph-solution-set': PlaneEquationLociProblem;
    'radian-definition': ArcSectorMeasuresProblem;
    'sector-area-derivation': ArcSectorMeasuresProblem;
    'geometry-primitives-drawing': GeometryPrimitivesProblem;
    'describe-line-position': GeometryPrimitivesProblem;
    'euclidean-definition-writing': GeometryPrimitivesProblem;
    'geometry-primitives-identification': GeometryPrimitivesProblem;
    'fractions-equivalence-model': ProperFractionUnitScalingProblem;
    'fractions-equivalence-unit-scaling': ProperFractionUnitScalingProblem;
    'fractions-equivalence-completion-model': FractionScalingProblem;
    'fractions-equivalence-explanation-model': FractionScalingProblem;
    'fractions-whole-equivalence': WholeNumberFractionEquivalenceProblem;
    'fractions-compare-benchmark-models': FractionComparisonProblem;
    'fractions-compare-models': FractionComparisonProblem;
    'fractions-benchmark-estimate': FractionBenchmarkArithmeticProblem;
    'fractions-benchmark-reasonableness': FractionBenchmarkArithmeticProblem;
    'fractions-quotient-interpretation': FractionPartitionQuotientProblem;
    'fractions-division-interpretation': FractionPartitionQuotientProblem;
    'fractions-general-division-interpretation': FractionDivisionRelationProblem;
    'fractions-division-execution': FractionPartitionQuotientProblem;
    'fractions-general-division-execution': FractionDivisionRelationProblem;
    'fractions-division-story-creation': FractionSharingQuotientProblem;
    'fractions-general-division-story-creation': FractionDivisionRelationProblem;
    'fractions-division-inverse-explanation': FractionSharingQuotientProblem;
    'fractions-general-division-inverse-explanation': FractionDivisionRelationProblem;
    'fractions-division-word-problem': FractionSharingQuotientProblem;
    'fractions-general-division-word-problem': FractionDivisionRelationProblem;
    'fractions-division-model-construction': FractionDivisionRelationProblem;
    'fractions-product-partition-interpretation': FractionProductProblem;
    'fractions-product-story-creation': FractionProductRelationProblem;
    'fractions-product-word-problem': FractionProductRelationProblem;
    'fractions-area-tiling-understanding': FractionRectangleTilingProblem;
    'fractions-rectangle-area': FractionRectangleAreaProblem;
    'fractions-area-product-construction': FractionRectangleLatticeProductProblem;
    'fractions-scaling-comparison': FractionScaleRelationProblem;
    'fractions-scaling-explanation': FractionScaleComparisonProblem;
    'fractions-interpretation-model': FractionArithmeticProblem;
    'fractions-reference-explanation': FractionReferenceQuantitiesProblem;
    'fractions-relative-share': FractionReferenceQuantitiesProblem;
    'fractions-operation-model': FractionArithmeticProblem;
    'fractions-understanding-model': FractionArithmeticProblem;
    'fractions-word-problem': FractionArithmeticProblem;
    'numbers-fraction-to-decimal': DecimalNotationProblem;
    'numbers-decimal-to-fraction': DecimalNotationProblem;
    'numbers-decimal-line': DecimalNotationProblem;
    'numbers-decimal-measurement': DecimalNotationProblem;
    'numbers-decimal-comparison': DecimalComparisonProblem;
    'shape-draw-circular-shape': ShapeCircleDefinitionProblem;
    'shape-draw-circular-rotation': ShapeCircleDefinitionProblem;
    'shape-draw-linear-shape': ShapePolygonDefinitionProblem;
    'shape-construct-measured-figure': ConstrainedFigureDrawingProblem;
    'shape-draw-linear-rotation': ShapePolygonDefinitionProblem;
    'shape-draw-excluded-quadrilateral': ShapeExcludedQuadrilateralProblem;
    'solid-net-construction': PolyhedralNetProblem;
    'solid-net-fold-prediction': PolyhedralNetProblem;
    'solid-net-construction-story': PolyhedralNetProblem;
    'net-surface-area': PolyhedralNetProblem;
    'net-surface-area-story': PolyhedralNetProblem;
    'statistical-question-classification': StatisticalQuestionsProblem;
    'distribution-description': NumericalDataProblem;
    'distribution-patterns-context': NumericalDataProblem;
    'center-summary-interpretation': NumericalDataProblem;
    'variation-summary-interpretation': NumericalDataProblem;
    'numerical-distribution-plot': NumericalDataProblem;
    'survey-output-interpretation': SurveyOutputProblem;
    'survey-linked-table-chart': SurveyOutputProblem;
    'data-observation-count': NumericalDataProblem;
    'data-attribute-description': NumericalDataProblem;
    'observation-log': ObservationRecordProblem;
    'simple-survey-plan': SurveyPlanningProblem;
    'systematic-list-and-count': FiniteChoiceProductProblem;
    'contextual-range-summary': NumericalDataProblem;
    'contextual-center-summary': NumericalDataProblem;
    'contextual-variation-summary': NumericalDataProblem;
    'statistical-summary-selection': NumericalDataProblem;
}


export type NetScalar = Readonly<AlgebraicScalar>;

export type NetPoint2 = Readonly<{x: NetScalar; y: NetScalar}>;

export type NetPoint3 = Readonly<{x: NetScalar; y: NetScalar; z: NetScalar}>;

export type NetProperRotation = readonly [readonly [NetScalar, NetScalar, NetScalar],
    readonly [NetScalar, NetScalar, NetScalar], readonly [NetScalar, NetScalar, NetScalar]];

export type NetFaceEdge = Readonly<{faceId: string; edgeIndex: number}>;

export type NetSolidFace = Readonly<{faceId: string}> & (
    | Readonly<{shape: 'triangle'; vertexIds: readonly [string, string, string]}>
    | Readonly<{shape: 'rectangle'; vertexIds: readonly [string, string, string, string]}>
);

export type NetSolidEdge = Readonly<{
    edgeId: string;
    vertexIds: readonly [string, string];
    /** Exact source edge table, two distinct outward face-cycle incidences. */
    incidences: readonly [NetFaceEdge, NetFaceEdge];
    lengthSquared: NetScalar;
}>;

export type NetFaceMeasure =
    | Readonly<{
        kind: 'rectangle'; baseEdgeIndex: number; adjacentEdgeIndex: number;
        base: NetScalar; height: NetScalar;
        areaProduct: ExactCoefficientArithmetic;
        area: NetScalar;
    }>
    | Readonly<{
        kind: 'triangle'; baseEdgeIndex: number; apexVertexIndex: number;
        /** Supporting-line foot; extension feet are valid, not a hidden acute-only family. */
        altitudeFoot: NetPoint2;
        base: NetScalar; height: NetScalar;
        /** SIGNED length along the directed selected base from its start to the foot.
         * May be0, negative, or greater than base. Together with b/h and correspondence
         * this is a congruence cue for construction, whereas b/h alone only fixes area.
         * Verified exactly as dot(foot-baseStart, baseEnd-baseStart)/base.
         */
        baseOffset: NetScalar;
        baseHeightProduct: ExactCoefficientArithmetic;
        halfAreaProduct: ExactCoefficientArithmetic;
        area: NetScalar;
    }>;

export type NetPlanarFace = Readonly<{
    faceId: string;
    /** One occurrence of each named source vertex, in the same outward source cycle
     * up to cyclic rotation. These local copies can differ from copies on cut seams.
     */
    vertices: readonly [Readonly<{solidVertexId: string; point: NetPoint2}>,
        Readonly<{solidVertexId: string; point: NetPoint2}>,
        Readonly<{solidVertexId: string; point: NetPoint2}>,
        ...Readonly<{solidVertexId: string; point: NetPoint2}>[]];
    measure: NetFaceMeasure;
}>;

export type NetEdgePair = Readonly<{
    solidEdgeId: string;
    /** Same two source incidences; unordered pair, each face edge exact. */
    incidences: readonly [NetFaceEdge, NetFaceEdge];
}>;

export type NetFaceFold = Readonly<{
    faceId: string;
    /** R*(u,v,0)+t is proper: R^T R=I and detR=+1, not merely |detR|=1.
     * All named face vertices map exactly. Hinge endpoints agree and ALL cut seam
     * endpoints close. One coherent sheet side is used across the connected tree.
     */
    rotation: NetProperRotation;
    translation: NetPoint3;
}>;

export type NetSurfaceAddition = Readonly<{
    faceId: string;
    /** Addition operands are previous prefix and this exact original face area;
     * either operand order is valid. Begins with0, visits every face once and ends
     * at the common total. Prefix0 is the sole nonpositive area-work quantity.
     */
    arithmetic: ExactCoefficientArithmetic;
}>;

export type PolyhedralNetProblem = Readonly<{
    kind: 'polyhedral-net-relations';
    solidKind: 'rectangular-prism' | 'triangular-prism' | 'triangular-pyramid' | 'rectangular-pyramid';
    unit: Readonly<{length: 'centimeters' | 'meters'; area: 'square-centimeters' | 'square-meters'}>;
    context: Readonly<{kind: 'closed-carton' | 'closed-solid-model'; boundary: 'all-external-faces'}>;
    solid: Readonly<{
        vertices: readonly [Readonly<{vertexId: string; point: NetPoint3}>, ...Readonly<{vertexId: string; point: NetPoint3}>[]];
        faces: readonly [NetSolidFace, ...NetSolidFace[]];
        edges: readonly [NetSolidEdge, ...NetSolidEdge[]];
    }>;
    net: Readonly<{
        faces: readonly [NetPlanarFace, ...NetPlanarFace[]];
        /** Connected F−1 hinge tree. A different coherent cut tree is valid. */
        hinges: readonly [NetEdgePair, ...NetEdgePair[]];
        /** Complementary exact source edge incidence pairs; no missing/excess seam. */
        cutSeams: readonly [NetEdgePair, ...NetEdgePair[]];
        folds: readonly [NetFaceFold, ...NetFaceFold[]];
    }>;
    surfaceArea: NetScalar;
    /** Empty incidence-only branch or complete additional all-external-face proof.
     * Array presence/completeness is real selected evidence, not a copied profile flag.
     */
    surfaceAdditivity: readonly NetSurfaceAddition[];
}>;


/**
 * Statistical investigations preserve anticipated response variability before
 * collection. All registries are dense with unique nonempty IDs; exact numeric
 * values are canonical reduced SignedRational values with no IEEE -0.
 * Source meanings and checked evidence carry no learner prompts or answer prose.
 */
export type StatisticalObservationUnit = {
    id: string;
    name: string;
    kind: 'person' | 'die' | 'triangle' | 'rectangle' | 'sealed-pencil-box';
};

export type StatisticalObservationOccasion = {
    id: string;
    /** Semantic occasion name, e.g. Monday or trial 1; never answer prose. */
    name: string;
};

export type StatisticalObservationIndex = {
    id: string;
    unitId: string;
    occasionId: string;
};

/**
 * Units x occasions is the actual relevant observation set, not a population
 * count guessed from a noun. Every pair occurs exactly once in indices.
 * A single person/die on several occasions therefore has several observations.
 */
export type StatisticalObservationPlan = {
    populationName: string;
    units: readonly [StatisticalObservationUnit, ...StatisticalObservationUnit[]];
    occasions: readonly [StatisticalObservationOccasion, ...StatisticalObservationOccasion[]];
    indices: readonly [StatisticalObservationIndex, ...StatisticalObservationIndex[]];
    /** Positive safe integer, exactly units.length * occasions.length; no -0. */
    observationCount: number;
};

export type StatisticalColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

/**
 * Concrete source semantics make the response domain independently checkable.
 * These are mathematical investigation attributes/rules, not task selectors.
 *
 * upper-face-number: die units; exact possible labels 1..6.
 * color-choice: person units; alternatives contains >=2 different colors;
 *               each person selects one available color on each occasion.
 * side-count: triangle/rectangle units matching shape; exact constant 3/4.
 * sealed-pencil-count: sealed-pencil-box units; EVERY box obeys the stated
 *                      packing rule, not merely an all-equal realized sample.
 */
export type StatisticalInvestigationAttribute =
    | {kind: 'upper-face-number'; die: 'standard-six-sided'}
    | {kind: 'color-choice'; alternatives: readonly [StatisticalColor, StatisticalColor, ...StatisticalColor[]]}
    | {kind: 'side-count'; shape: 'triangle' | 'rectangle'}
    | {
        kind: 'sealed-pencil-count';
        /** Nonnegative safe whole count, including zero; never IEEE -0. */
        pencilsPerBox: number;
    };

/**
 * Complete finite admissible response set for this admitted semantic family.
 * Numeric values and categorical values are distinct. The
 * order is not mathematically significant. The attribute fixes this set:
 * 1..6, available menu colors, {3}/{4}, or {pencilsPerBox}, respectively.
 */
export type StatisticalResponseDomain =
    | {kind: 'numeric'; values: readonly [SignedRational, ...SignedRational[]]}
    | {kind: 'categorical'; values: readonly [StatisticalColor, ...StatisticalColor[]]};

export type StatisticalResponse =
    | {kind: 'numeric'; value: SignedRational}
    | {kind: 'categorical'; value: StatisticalColor};

export type StatisticalIndexedResponse = {
    observationId: string;
    response: StatisticalResponse;
};

/**
 * These certify properties of the ORIGINAL relevant observation set and its
 * admissible responses before collection. They are not requested answers.
 *
 * single-observation: observationCount=1, exact sole index supplied. There is
 * no between-observation variation even if that one response was uncertain.
 * constant-response: complete responseDomain has exactly one response, reused
 * at every relevant index; may hold for one or many units/occasions.
 * anticipated-variation: >=2 relevant indices; the two supplied index IDs and
 * responses are distinct, admissible possibilities. The admitted variable
 * attributes allow independently choosing these responses at those indices.
 * It is not a promise that a future finite sample will contain both values.
 *
 * For a singleton index with a singleton domain, either fixed certificate is
 * valid. Guards validate mathematics, not equality to builder serialization.
 */
export type StatisticalVariabilityEvidence =
    | {kind: 'single-observation'; observationId: string}
    | {kind: 'constant-response'; response: StatisticalResponse}
    | {
        kind: 'anticipated-variation';
        possibilities: readonly [StatisticalIndexedResponse, StatisticalIndexedResponse];
    };

export type StatisticalInvestigation = {
    id: string;
    observationPlan: StatisticalObservationPlan;
    attribute: StatisticalInvestigationAttribute;
    responseDomain: StatisticalResponseDomain;
    variability: StatisticalVariabilityEvidence;
};

export type StatisticalQuestionsProblem = {
    kind: 'statistical-questions';
    /**
     * Broad uniform family: any coherent nonempty array, including repeated
     * classes. Canonical sampling supplies at least one variable and one fixed
     * investigation. Runtime consumers do not narrow to that sampler allocation.
     */
    investigations: readonly [StatisticalInvestigation, ...StatisticalInvestigation[]];
};


/** Complete shared numerical-data model for sequential packages23–28; only actual current leaves receive view mappings. */
export type NumericalDataScalar = Readonly<AlgebraicScalar>;

export type NumericalDataPosition = Readonly<{
    value: NumericalDataScalar;
    /** Exact possibly NONINTEGER interval coordinate: value=min+step*axisPosition. */
    axisPosition: NumericalDataScalar;
}>;

/** Names label source facts; they never contain a ready question/answer/reason. */
export type NumericalDataStudy = Readonly<{
    id: string;
    populationName: string;
    observationalUnitName: string;
    units: readonly [Readonly<{id: string; name: string}>, ...Readonly<{id: string; name: string}>[]];
    occasions: readonly [Readonly<{id: string; name: string}>, ...Readonly<{id: string; name: string}>[]];
    selection: 'distinct-units' | 'repeated-occasions';
    attribute: Readonly<{id: string; name: string}> & (
        | Readonly<{kind: 'length'; unit: 'centimeters' | 'meters'; method: 'ruler'; precision: NumericalDataScalar}>
        | Readonly<{kind: 'duration'; unit: 'seconds' | 'minutes'; method: 'timer'; precision: NumericalDataScalar}>
        | Readonly<{kind: 'temperature'; unit: 'degrees-celsius'; method: 'thermometer'; precision: NumericalDataScalar}>
        | Readonly<{kind: 'count'; unit: 'items'; method: 'counted'; countedObject: string}>
    );
    /** Real investigation context, never an instruction to choose a named method. */
    goal:
        | Readonly<{kind: 'describe-recorded-collection'}>
        | Readonly<{kind: 'routine-member'}>
        | Readonly<{kind: 'equally-allocated-total'}>;
}>;

export type NumericalDataRecord = Readonly<{
    id: string;
    unitId: string;
    occasionId: string;
    value: NumericalDataScalar;
}>;

/** A middle position in one actual ordered subcollection; positions are ONE-based. */
export type NumericalMiddle = Readonly<{
    orderedRecordIds: readonly [string, ...string[]];
    positions: readonly [number] | readonly [number, number];
    centralRecordIds: readonly [string] | readonly [string, string];
    centralValues: readonly [NumericalDataScalar] | readonly [NumericalDataScalar, NumericalDataScalar];
    value: NumericalDataScalar;
}>;

export type NumericalDataSummaryCore = Readonly<{
    count: number;
    /** Complete stable permutation of original records, preserving ties. */
    orderedRecordIds: readonly [string, ...string[]];
    sum: NumericalDataScalar;
    minimum: NumericalDataScalar;
    maximum: NumericalDataScalar;
    mean: NumericalDataScalar;
    median: NumericalMiddle;
    quartiles: Readonly<{
        convention: 'median-of-halves-excluding-odd-center';
        lowerHalf: NumericalMiddle;
        upperHalf: NumericalMiddle;
        q1: NumericalDataScalar;
        q3: NumericalDataScalar;
    }>;
    iqr: NumericalDataScalar;
    /** One row per record, in original order; center is ALWAYS the arithmetic mean. */
    deviations: readonly Readonly<{recordId: string; value: NumericalDataScalar;
        signedDifference: NumericalDataScalar; absoluteDifference: NumericalDataScalar}>[];
    absoluteDeviationSum: NumericalDataScalar;
    mad: NumericalDataScalar;
}>;

export type NumericalFrequency = Readonly<{
    id: string;
    value: NumericalDataScalar;
    recordIds: readonly [string, ...string[]];
    count: number;
}>;

export type NumericalDataPlots = Readonly<{
    /** Complete scales; existing SignedRationalAxis honestly requires zero present. */
    valueAxis: Readonly<SignedRationalAxis>;
    /** Nonnegative frequency scale, min0/zeroIndex0; no copied plot-choice flag. */
    countAxis: Readonly<SignedRationalAxis>;
    dots: readonly Readonly<{recordId: string; frequencyId: string;
        valueLocation: NumericalDataPosition; stackOrdinal: number; stackLocation: NumericalDataPosition}>[];
    histogram: Readonly<{
        convention: 'equal-width-left-closed-right-open-final-right-closed';
        width: NumericalDataScalar;
        bins: readonly [Readonly<{id: string; lower: NumericalDataScalar; upper: NumericalDataScalar;
            lowerClosed: true; upperClosed: boolean; recordIds: readonly string[]; count: number;
            left: NumericalDataPosition; right: NumericalDataPosition; top: NumericalDataPosition}>,
            ...Readonly<{id: string; lower: NumericalDataScalar; upper: NumericalDataScalar;
                lowerClosed: true; upperClosed: boolean; recordIds: readonly string[]; count: number;
                left: NumericalDataPosition; right: NumericalDataPosition; top: NumericalDataPosition}>[]];
    }>;
    box: Readonly<{
        quartileConvention: 'median-of-halves-excluding-odd-center';
        whiskerConvention: 'observed-minimum-maximum';
        minimum: NumericalDataPosition;
        q1: NumericalDataPosition;
        median: NumericalDataPosition;
        q3: NumericalDataPosition;
        maximum: NumericalDataPosition;
    }>;
}>;

export type NumericalShapeFacts = Readonly<{
    /** Complete adjacent support gaps, not a mean-minus-median shortcut. */
    gaps: readonly Readonly<{leftFrequencyId: string; rightFrequencyId: string; width: NumericalDataScalar}>[];
    /** Largest class multiplicity, not the number of modes. */
    maximumFrequency: number;
    /**
     * Complete global maximum-frequency support classes, including ties.
     * These are NOT automatically distinct local peaks or convention-independent
     * modes: an all-unique/flat collection can honestly be described as flat.
     */
    maximumFrequencyIds: readonly [string, ...string[]];
    midrange: NumericalDataScalar;
    /** Reflect every occupied support value about midrange; absent reflection has count0. */
    reflections: readonly Readonly<{frequencyId: string; reflectedValue: NumericalDataScalar;
        reflectedFrequencyId: string | null; count: number; reflectedCount: number}>[];
    leftMedianExtent: NumericalDataScalar;
    rightMedianExtent: NumericalDataScalar;
}>;

export type NumericalMeanProof = Readonly<{
    kind: 'arithmetic-mean';
    recordIds: readonly [string, ...string[]];
    sum: NumericalDataScalar;
    quotient: ExactCoefficientArithmetic;
}>;

export type NumericalMiddleProof = Readonly<{
    middle: NumericalMiddle;
    arithmetic:
        | Readonly<{kind: 'single-central-value'; recordId: string; value: NumericalDataScalar}>
        /**
         * The exact relation (first+second)/2=result. Do not require storing the
         * potentially unsafe UNREPRESENTED numerator first+second separately.
         */
        | Readonly<{kind: 'central-pair-average'; operands: readonly [NumericalDataScalar, NumericalDataScalar];
            divisor: 2; result: NumericalDataScalar}>;
}>;

export type NumericalMedianProof = Readonly<{kind: 'median'; positional: NumericalMiddleProof}>;

export type NumericalQuartileProof = Readonly<{
    kind: 'quartiles'; convention: 'median-of-halves-excluding-odd-center';
    lowerHalf: NumericalMiddleProof; upperHalf: NumericalMiddleProof;
}>;

export type NumericalMadProof = Readonly<{
    kind: 'mean-absolute-deviation';
    center: NumericalDataScalar;
    deviations: readonly Readonly<{recordId: string; subtraction: ExactCoefficientArithmetic;
        signedDifference: NumericalDataScalar; absoluteDifference: NumericalDataScalar}>[];
    absoluteDeviationSum: NumericalDataScalar;
    quotient: ExactCoefficientArithmetic;
}>;

export type NumericalIqrProof = Readonly<{
    kind: 'interquartile-range';
    quartiles: NumericalQuartileProof;
    subtraction: ExactCoefficientArithmetic;
}>;

export type NumericalFrequencyProof = Readonly<{
    kind: 'frequency-partition';
    classes: readonly [Readonly<{frequencyId: string; recordIds: readonly [string, ...string[]]; count: number}>,
        ...Readonly<{frequencyId: string; recordIds: readonly [string, ...string[]]; count: number}>[]];
    histogramMemberships: readonly Readonly<{binId: string; recordIds: readonly string[]; count: number}>[];
    totalCount: number;
}>;

export type NumericalSampleProof = Readonly<{
    kind: 'sample-cardinality';
    /** Complete bijection onto1..N; repeated values retain different record IDs. */
    enumeration: readonly Readonly<{recordId: string; ordinal: number}>[];
    count: number;
}>;

export type NumericalVariableProof = Readonly<{
    kind: 'variable-recording';
    attributeId: string;
    /** Actual recording incidences, not a metadata-only selected Boolean. */
    incidences: readonly Readonly<{recordId: string; unitId: string; occasionId: string;
        attributeId: string; method: NumericalDataStudy['attribute']['method']; value: NumericalDataScalar}>[];
}>;

export type NumericalShapeProof = Readonly<{
    kind: 'empirical-shape';
    /** Selected mathematical witnesses may be symmetric or asymmetric; never a skew answer badge. */
    symmetry:
        | Readonly<{kind: 'reflection-equality'; center: NumericalDataScalar;
            pairs: readonly Readonly<{frequencyId: string; reflectedFrequencyId: string; commonCount: number}>[]}>
        | Readonly<{kind: 'reflection-inequality'; center: NumericalDataScalar;
            frequencyId: string; reflectedValue: NumericalDataScalar;
            reflectedFrequencyId: string | null; firstCount: number; secondCount: number}>;
    /** Same neutral global-maximum classes; no inferred number-of-peaks claim. */
    maximumFrequencyIds: readonly [string, ...string[]];
    medianTailComparison: Readonly<{left: NumericalDataScalar; right: NumericalDataScalar; relation: 'less' | 'equal' | 'greater'}>;
    /** Complete support gap facts allow truthful descriptions of isolated tails/gaps. */
    gaps: readonly Readonly<{leftFrequencyId: string; rightFrequencyId: string; width: NumericalDataScalar}>[];
}>;

export type NumericalVariabilityProof = Readonly<{
    kind: 'observed-variability';
    orderedRecordIds: readonly [string, string];
    lower: NumericalDataScalar; upper: NumericalDataScalar;
    positiveDifference: ExactCoefficientArithmetic;
}>;

/**
 * A reference for unusualness, not a hard admissibility bound on recorded values.
 * This constructive criterion also requires an EMPIRICAL separation from the
 * majority of actual observations inside the routine band. A band violation
 * alone does not prove that an observation is unusual relative to these data.
 */
export type NumericalDepartureCriterion = Readonly<{
    kind: 'separated-from-routine-majority';
    lower: NumericalDataScalar;
    upper: NumericalDataScalar;
    /** Positive distance in the recorded attribute unit; equality qualifies. */
    minimumSeparation: NumericalDataScalar;
    referenceSource: 'routine-operation-reference' | 'study-reference-range';
}>;

export type NumericalDepartureFacts = Readonly<{
    criterion: NumericalDepartureCriterion;
    /** Complete every-record comparisons; equality is IN the reference band. */
    comparisons: readonly Readonly<{recordId: string; lowerRelation: 'less' | 'equal' | 'greater';
        upperRelation: 'less' | 'equal' | 'greater'; outside: boolean}>[];
    /** COMPLETE in-band set, a strict majority of this actual collection. */
    ordinaryRecordIds: readonly [string, ...string[]];
    /**
     * One row for EVERY out-of-band record, to an actual closest in-band record;
     * ties may choose either closest ID. Thus each stored distance is the minimum
     * empirical separation from the reference group, not just from the band edge.
     */
    separations: readonly Readonly<{recordId: string; nearestOrdinaryRecordId: string;
        subtraction: ExactCoefficientArithmetic; absoluteDifference: NumericalDataScalar;
        thresholdRelation: 'less' | 'equal' | 'greater'}>[];
    /** Exactly out-of-band records whose minimum separation is >= the threshold. */
    exceptionalRecordIds: readonly string[];
}>;

export type NumericalOutlierProof = Readonly<{
    kind: 'criterion-backed-departure';
    facts: NumericalDepartureFacts;
    /** Nonempty for a selected StatisticalOutlier claim; shared facts may have none. */
    exceptionalRecordIds: readonly [string, ...string[]];
}>;

/** Mathematical counterfactual change, not a recommendation or choose-method flag. */
export type NumericalSensitivityProof = Readonly<{
    kind: 'single-record-replacement';
    recordId: string;
    originalValue: NumericalDataScalar;
    replacementValue: NumericalDataScalar;
    referenceSource: 'documented-routine-value';
    /** Same original record identity set, evaluated with exactly one changed value. */
    modified: NumericalDataSummaryCore;
    modifiedProofs: readonly [NumericalMeanProof, NumericalMedianProof, NumericalMadProof, NumericalIqrProof];
    changes: readonly [
        Readonly<{measure: 'mean'; difference: ExactCoefficientArithmetic; absoluteDifference: NumericalDataScalar}>,
        Readonly<{measure: 'median'; difference: ExactCoefficientArithmetic; absoluteDifference: NumericalDataScalar}>,
        Readonly<{measure: 'mad'; difference: ExactCoefficientArithmetic; absoluteDifference: NumericalDataScalar}>,
        Readonly<{measure: 'iqr'; difference: ExactCoefficientArithmetic; absoluteDifference: NumericalDataScalar}>
    ];
    /** Actual change comparisons, not a universal robustness theorem. */
    centerChangeRelation: 'less' | 'equal' | 'greater';
    spreadChangeRelation: 'less' | 'equal' | 'greater';
}>;

export type NumericalRangeProof = Readonly<{
    kind: 'data-range';
    orderedRecordIds: NumericalDataSummaryCore['orderedRecordIds'];
    minimumRecordIds: readonly string[];
    maximumRecordIds: readonly string[];
    subtraction: ExactCoefficientArithmetic;
}>;

export type NumericalQuadraticSpreadProof = Readonly<{
    kind: 'quadratic-spread';
    squares: readonly Readonly<{recordId: string; difference: NumericalDataScalar; square: NumericalDataScalar}>[];
    squareSum: NumericalDataScalar;
    quotient: ExactCoefficientArithmetic;
}>;

export type NumericalDataRelation = NumericalRangeProof | NumericalQuadraticSpreadProof | NumericalMeanProof | NumericalMedianProof | NumericalQuartileProof
    | NumericalMadProof | NumericalIqrProof | NumericalFrequencyProof | NumericalSampleProof | NumericalVariableProof
    | NumericalShapeProof | NumericalVariabilityProof | NumericalOutlierProof | NumericalSensitivityProof;

export type NumericalDataProblem = Readonly<{
    kind: 'numerical-data';
    study: NumericalDataStudy;
    /** At least4 records; duplicates in VALUE are retained, IDs remain unique. */
    records: readonly [NumericalDataRecord, NumericalDataRecord, NumericalDataRecord, NumericalDataRecord, ...NumericalDataRecord[]];
    summary: NumericalDataSummaryCore;
    frequencies: readonly [NumericalFrequency, ...NumericalFrequency[]];
    plots: NumericalDataPlots;
    shapeFacts: NumericalShapeFacts;
    /** Criterion is real semantic input; null means no criterion was specified. */
    departureFacts: NumericalDepartureFacts | null;
    /** Nonempty genuine checked relation objects; no copied profile/raw labels. */
    relations: readonly [NumericalDataRelation, ...NumericalDataRelation[]];
}>;
