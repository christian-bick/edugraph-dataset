import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {resolveDeclaredOperation} from '../../arithmetic/helpers.ts';

const operationMappings = [
    [[Area.Addition], Area.Addition],
    [[Area.Subtraction], Area.Subtraction],
    [[Area.Multiplication], Area.Multiplication],
    [[Area.Division], Area.Division]
] as const;

const selectOperation = selectExactLabelSetMap(operationMappings);

export const measurementWordProblemOperationChoices = operationMappings.map(([labels]) => labels);

/** Validate the declared bundle, then preserve the existing operation resolver's entropy consumption. */
export const resolveMeasurementWordProblemOperation = withLabelChoices(exactResolver((labels: string[]) => {
    const operation = selectOperation(labels);
    return operation === undefined ? undefined : resolveDeclaredOperation([operation]);
}), selectOperation.labelChoices!);

// The same-unit division stories always divide by a count from 2 to 6.
// For integer division the dividend is at least the divisor. Preserve all
// supported pairs of operand widths before drawing the numeric witnesses.
const group = [Scope.IntegerDivisor, Scope.SingleDigitDivisor];
const one = [Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
const two = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand];
const operandDigitMappings = [
    [[], false],
    [[Scope.SingleDigitLargestOperand], {role: 'largest', digits: 1}],
    [one, {role: 'integer', smallest: 1, largest: 1}],
    [two, {role: 'integer', smallest: 1, largest: 2}],
    [[Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand], {role: 'integer', smallest: 2, largest: 2}],
    [[...group, Scope.FractionDividend], {role: 'divisor', digits: 1}],
    [[...group, Scope.DecimalDividend], {role: 'divisor', digits: 1}],
    [[...group, Scope.IntegerDividend, Scope.SingleDigitDividend, ...one], {role: 'integer', smallest: 1, largest: 1}],
    [[...group, Scope.IntegerDividend, Scope.TwoDigitDividend, ...two], {role: 'integer', smallest: 1, largest: 2}]
] as const;

export const measurementWordProblemOperandDigitChoices = operandDigitMappings.map(([labels]) => labels);
export const resolveMeasurementWordProblemOperandDigits = withLabelChoices(
    selectExactLabelSetMap(operandDigitMappings),
    {kind: 'alternatives', alternatives: measurementWordProblemOperandDigitChoices}
);
