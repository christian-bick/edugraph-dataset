import {Area, Scope} from 'edugraph-ts/generated';
import type {labelLensSelections} from './label-lenses.ts';

export type LensId = keyof typeof labelLensSelections;

const roles = ['dividendType', 'divisorType', 'dividendDigits', 'divisorDigits'] as const;
const extrema = ['smallestOperandDigits', 'largestOperandDigits'] as const;
const calculation = [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division] as const;
const laws = [Area.AssociativeLaw, Area.CommutativeLaw, Area.DistributiveLaw];
const boxes = ['operations-boxes', 'operations-vertical', 'operations-boxes-inversion', 'operations-vertical-inversion'];

/** Reviewed contracts. Only positive evidence can establish that a lens is empty.
 * Keep selectors and exceptions here so each change is bound to the policy digest. */
export const supervisionPolicy = {
    evaluatorVersion: 2,
    roles, extrema, calculation,
    integerRoles: [
        {type: 'dividendType', integer: Scope.IntegerDividend, digits: 'dividendDigits'},
        {type: 'divisorType', integer: Scope.IntegerDivisor, digits: 'divisorDigits'}
    ],
    concrete: [
        {id: 'sign', parent: Scope.NumericSign}, {id: 'zero', parent: Scope.NumericZero},
        {id: 'referenceFrames', parent: Scope.ReferenceFrameComplexity}, {id: 'base', parent: Scope.NumericBase}
    ],
    pairs: {
        generator: 'arithmetic-ops-pairs',
        bare: boxes,
        contextual: ['operations-number-line-arithmetic', 'measurement-word-problem', 'operations-representation',
            'operations-word-problem', 'operations-word-problem-inversion',
            'operations-word-problem-within-100', 'operations-word-problem-within-100-inversion']
    },
    measurement: {generator: 'measurement-word-problems', view: 'measurement-word-problem-same-unit'},
    divisionAlgorithms: [Area.DivisionPartialQuotients, Area.DivisionStandardAlgorithm],
    integerExpressions: [
        {generator: 'arithmetic-ops-triples', views: [...boxes, 'operations-word-problem', 'operations-word-problem-inversion'],
            count: Scope.ThreeOperands, areas: [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Equation, ...laws]},
        {generator: 'arithmetic-ops-four', views: boxes, count: Scope.FourOperands, areas: [Area.Addition]},
        {generator: 'arithmetic-property-relations', views: ['operations-properties', 'operations-properties-explanation'],
            count: Scope.ThreeOperands, areas: [Area.Addition, Area.Multiplication, ...laws]},
        {generator: 'arithmetic-estimation', views: ['operations-answer-reasonableness'],
            count: Scope.TwoOperands, areas: [...calculation, Area.IntegerRounding]},
        {generator: 'arithmetic-word-problems-two-step', views: ['operations-word-problem-within-100'],
            count: Scope.ThreeOperands, areas: calculation},
        {generator: 'arithmetic-word-problems-letter-equation', views: ['operations-word-problem-equation-formalization'],
            count: Scope.ThreeOperands, areas: [...calculation, Area.Equation]},
        {generator: 'arithmetic-word-problems-rounding', views: ['operations-word-problem-reasoning'],
            count: Scope.ThreeOperands, areas: [...calculation, Area.IntegerRounding]}
    ],
    knownFact: {generator: 'arithmetic-known-fact-derivation', views: ['operations-known-fact-derivation', 'operations-known-fact-inversion'],
        areas: [Area.Equation, Area.MultiplicationKnownFactDerivation, Area.DivisionKnownFactDerivation, Area.PlaceValue, ...laws]},
    sharing: ['equal-groups-collection', 'number-array'],
    divisionTasks: ['fraction-division-relations', 'fraction-quotient-model', 'fraction-unit-partition-model',
        'fraction-unit-sharing-relations', 'unit-rate-relations', 'rational-problem-calculations', 'integer-quotient-relations',
        'decimal-division-model', 'decimal-power-ten-scaling', 'place-value-scaling', 'decimal-place-value-scaling'],
    rewriteAreas: [Area.DecimalEquivalence, Area.DecimalNotation, Area.FractionNotation, Area.FractionEquivalence,
        Area.Multiplication, Area.ProportionalScaling],
    pureComparison: [
        {generator: 'fraction-comparison', views: ['fractions-compare-models', 'fractions-compare-benchmark-models'],
            areas: [Area.FractionCommonNumeratorComparison, Area.FractionCommonDenominatorComparison,
                Area.FractionReferenceComparison, Area.NumericInequality, Area.NumericEquality]},
        {generator: 'decimal-comparison', views: ['numbers-decimal-comparison'],
            areas: [Area.DecimalPrecision, Area.NumerationWithDecimals, Area.NumericInequality, Area.NumericEquality]}
    ],
    fractionOperations: {
        generator: 'fraction-arithmetic',
        calculation: ['fractions-operation-model', 'fractions-understanding-model'],
        contextual: ['fractions-interpretation-model', 'fractions-word-problem'],
        areas: [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Equation,
            Area.IteratedOperation, Area.FractionEquivalence]
    },
    rewrites: [
        {generator: 'decimal-notation', views: ['numbers-decimal-measurement', 'numbers-decimal-to-fraction',
            'numbers-fraction-to-decimal'], area: Area.DecimalEquivalence},
        {generator: 'fraction-equivalence', views: ['fractions-equivalence-explanation-model',
            'fractions-equivalence-model'], area: Area.FractionEquivalence},
        {generator: 'fraction-tenths-equivalence', views: ['fractions-equivalence-completion-model',
            'fractions-equivalence-explanation-model'], area: Area.FractionEquivalence}
    ],
    score: {generator: 'rational-property-relations', view: 'rational-multistep-strategy-story',
        areas: [Area.ArithmeticEvaluation, Area.Addition, Area.Subtraction, Area.Multiplication, Area.AssociativeLaw,
            Area.CommutativeLaw, Area.DistributiveLaw, Area.InverseElement]},
    qualitative: [
        ['measurement-attribute', 'measure-attributes', [Area.MeasuringLength, Area.MeasuringWeight]],
        ['measurement-tool-selection', 'measure-select-tool', [Area.MeasuringLength]],
        ['shape-category-hierarchy', 'shape-hierarchy-classification', [Area.ShapeClassification, Area.ShapeSubsumption]],
        ['shape-category-hierarchy', 'shape-inherited-attributes', [Area.ShapeClassification, Area.ShapeSubsumption]],
        ['shape-classify-attributes', 'shape-classify-attributes', [Area.ShapeClassification]],
        ['shape-position', 'shape-position', [Area.SpatialPosition]]
    ]
} as const;
