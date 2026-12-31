import {Area, Scope} from 'edugraph-ts/generated';
import type {
    DependencyEntitySelector, DependencyRelationInput, LabelDependencyGraph, LabelDependencyRelation
} from '../types/label-dependencies.ts';

const annotation = (selection: DependencyEntitySelector): DependencyRelationInput => ({selection, source: 'annotations'});
const area = (root: string): DependencyRelationInput => ({selection: {root}, source: 'areas'});
const alternatives = (ruleId: string, inputs: readonly (readonly DependencyRelationInput[])[],
    outputs: readonly DependencyEntitySelector[], idPrefix = ruleId): LabelDependencyRelation[] => inputs.map((selection, index) => ({
    id: `${idPrefix}-${index + 1}`, ruleId, inputs: selection, outputs
}));

export const operandDigitSelection = {root: Scope.OperandDigitCount} as const;
export const positionalRepresentationSelection = {labels: [
    Scope.ArabicNumerals, Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation
]} as const;
export const concreteFrameSelection = {labels: [Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]} as const;
export const frameSystemSelection = {labels: [Scope.Numberline, Scope.CartesianCoordinateSystem]} as const;
const frameAreas = [
    Area.FractionReferenceComparison, Area.FractionCommonNumeratorComparison, Area.FractionCommonDenominatorComparison,
    Area.UnitConversion, Area.UnitScaleRelation, Area.SpatialPosition,
    Area.PercentageRateApplication, Area.PercentageRateDetermination
];
export const divisionAreas = [Area.Division, Area.DivisionKnownFactDerivation, Area.PartitiveDivision,
    Area.QuotativeDivision, Area.DivisionPartialQuotients, Area.DivisionStandardAlgorithm];
const operandInputs = [annotation({root: Scope.OperandCardinality}), annotation(operandDigitSelection)];
const integerKinds: DependencyRelationInput = {
    selection: {root: Scope.NumericSpace}, source: 'annotations',
    within: {root: Scope.IntegerNumbers, ignore: [Scope.DecimalNumbers]}
};

const relations = [
    ...alternatives('LD-NUM-01', [
        [annotation({root: Scope.NumericAbstraction})], [annotation({root: Scope.Numerals})],
        ...operandInputs.map(input => [input])
    ], [{root: Scope.NumericSpace}, {root: Scope.NumericRange}, {root: Scope.NumericSign}, {root: Scope.NumericZero}]),
    ...alternatives('LD-POSITIONAL-01', [[annotation(positionalRepresentationSelection)],
        [area(Area.PlaceValue)], [area(Area.DecimalNotation)]], [{root: Scope.NumericBase}]),
    ...alternatives('LD-OPERANDS-01', operandInputs.map(input => [input]), [{root: Scope.OperandCardinality}]),
    ...alternatives('LD-REPRESENTATION-01', [[annotation({root: Scope.IntegerNumbers})]],
        [{root: Scope.NumberRepresentation}]),
    ...alternatives('LD-EXTREMA-01', [[annotation({root: Scope.OperandCardinality}), integerKinds]],
        [{root: Scope.SmallestOperandDigitCount}, {root: Scope.LargestOperandDigitCount}]),
    ...alternatives('LD-DIVISION-01', divisionAreas.map(root => [area(root)]),
        [{root: Scope.DividendNumberType}, {root: Scope.DivisorNumberType}]),
    ...alternatives('LD-INTEGER-DIVIDEND-01', [[annotation({root: Scope.IntegerDividend})]],
        [{root: Scope.DividendDigitCount}]),
    ...alternatives('LD-INTEGER-DIVISOR-01', [[annotation({root: Scope.IntegerDivisor})]],
        [{root: Scope.DivisorDigitCount}]),
    ...alternatives('LD-FRACTION-01', [[annotation({root: Scope.FractionNumbers})]],
        [{labels: [Scope.ProperFractions, Scope.ImproperFractions]}]),
    ...alternatives('LD-DECIMAL-01', [[annotation({root: Scope.DecimalNumbers})]], [{root: Scope.NumericBase}]),
    ...alternatives('LD-NUM-01', [Area.Arithmetic, Area.NumberSense, Area.WritingNumbers, Area.ProportionSense]
        .map(root => [area(root)]),
    [{root: Scope.NumericSpace}, {root: Scope.NumericRange}, {root: Scope.NumericSign}, {root: Scope.NumericZero}], 'LD-NUM-01-area'),
    ...alternatives('LD-OPERANDS-01', [[area(Area.ArithmeticOperations)], [area(Area.ArithmeticEvaluation)],
        [area(Area.ArithmeticExpression), area(Area.Operand)]], [{root: Scope.OperandCardinality}], 'LD-OPERANDS-01-area'),
    ...alternatives('LD-FRAME-01', [[annotation(frameSystemSelection)], ...frameAreas.map(root => [area(root)])],
        [concreteFrameSelection])
];
const entitiesOf = (selection: DependencyEntitySelector): readonly string[] =>
    'root' in selection ? [selection.root] : selection.labels;

/** Inputs are AND; relations sharing ruleId are OR. Each output selector requires any matching label. */
export const labelDependencies = {
    version: 2,
    entities: [...new Set(relations.flatMap(relation => [
        ...relation.outputs.flatMap(entitiesOf),
        ...relation.inputs.flatMap(input => [
            ...entitiesOf(input.selection), ...(input.within ? [input.within.root, ...input.within.ignore ?? []] : [])
        ])
    ]))].sort(),
    relations
} as const satisfies LabelDependencyGraph;
