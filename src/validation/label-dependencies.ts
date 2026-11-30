import {Area, Scope} from 'edugraph-ts/generated';
import type {
    DependencyEntitySelector, DependencyRelationInput, LabelDependencyGraph, LabelDependencyRelation
} from '../types/label-dependencies.ts';

const annotation = (selection: DependencyEntitySelector): DependencyRelationInput => ({selection, source: 'annotations'});
const area = (root: string): DependencyRelationInput => ({selection: {root}, source: 'areas'});
const alternatives = (ruleId: string, inputs: readonly (readonly DependencyRelationInput[])[],
    outputs: readonly DependencyEntitySelector[]): LabelDependencyRelation[] => inputs.map((selection, index) => ({
    id: `${ruleId}-${index + 1}`, ruleId, inputs: selection, outputs
}));

// Explicit alternatives preserve the reviewed width candidates in the pinned ontology.
// The four organizational role groups are deliberately not accepted width annotations.
export const operandDigitSelection = {labels: [
    Scope.SingleDigitSmallestOperand, Scope.MultipleDigitSmallestOperand,
    Scope.SingleDigitLargestOperand, Scope.MultipleDigitLargestOperand,
    Scope.SingleDigitDividend, Scope.MultipleDigitDividend,
    Scope.SingleDigitDivisor, Scope.MultipleDigitDivisor
]} as const;
export const positionalRepresentationSelection = {labels: [
    Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation
]} as const;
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
    ...alternatives('LD-OPERANDS-02', [Area.ArithmeticOperations, Area.IntegerArithmetic].flatMap(root =>
        operandInputs.map(input => [area(root), integerKinds, input])), [operandDigitSelection]),
    ...alternatives('LD-FRACTION-01', [[annotation({root: Scope.FractionNumbers})]],
        [{labels: [Scope.ProperFractions, Scope.ImproperFractions]}]),
    ...alternatives('LD-DECIMAL-01', [[annotation({root: Scope.DecimalNumbers})]], [{root: Scope.NumericBase}])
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
