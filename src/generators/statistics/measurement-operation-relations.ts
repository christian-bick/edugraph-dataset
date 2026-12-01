import {Scope} from 'edugraph-ts/generated';
import type {RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import type {MeasurementLinePlotFractionProblem} from '../../types/problems.ts';
import {measurementQuantity} from './measurement-number-claims.ts';

export const measurementOperationRelationScopes = [Scope.CommonDenominator, Scope.CommonNumerator,
    Scope.UnlikeDenominators] as const;

/** Raw facts about the assessed operands, before specialization removes relation ancestors. */
export function measurementOperandRelations(operands: readonly RequiredNumberQuantity[]): string[] {
    const fractions = operands.filter(operand => operand.form === 'fraction' || operand.form === 'mixed');
    if (fractions.length < 2) return [];
    return [fractions.every(operand => operand.denominator === fractions[0]!.denominator)
        ? Scope.CommonDenominator : Scope.UnlikeDenominators,
    ...(fractions.every(operand => operand.numerator === fractions[0]!.numerator) ? [Scope.CommonNumerator] : [])];
}

/** The requested calculation only; plot observations and preliminary totals are not its operands. */
export function measurementLinePlotOperationRelations(data: MeasurementLinePlotFractionProblem): string[] {
    const q = (numerator: number) => measurementQuantity(numerator, data.denominator), relation = data.relation;
    if (relation.operation === 'addition') return measurementOperandRelations(relation.operandNumerators.map(q));
    if (relation.operation === 'subtraction') return measurementOperandRelations([
        q(relation.minuendNumerator), q(relation.subtrahendNumerator)]);
    if (relation.operation === 'multiplication') return measurementOperandRelations([
        q(relation.operandNumerator), {form: 'integer', value: relation.frequency}]);
    return measurementOperandRelations([q(relation.totalNumerator), {form: 'integer', value: relation.recipientCount}]);
}
