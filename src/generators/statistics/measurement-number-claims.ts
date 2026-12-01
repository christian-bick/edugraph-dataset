import {requiredNumberLabels, type RequiredNumberQuantity} from '../../lib/fraction-claims.ts';
import type {MeasurementDataProblem, MeasurementExtremaProblem, MeasurementLinePlotFractionProblem} from '../../types/problems.ts';

/** These measurement views reduce their fractional glyphs and use mixed form above one. */
export function measurementQuantity(numerator: number, denominator: number): RequiredNumberQuantity {
    if (!Number.isSafeInteger(numerator) || numerator < 0 || !Number.isSafeInteger(denominator) || denominator <= 0) {
        throw new Error('Measurement quantities require a nonnegative lattice numerator and positive denominator.');
    }
    if (numerator % denominator === 0) return {form: 'integer', value: numerator / denominator};
    const whole = Math.floor(numerator / denominator), remainder = numerator % denominator;
    let a = remainder, b = denominator;
    while (b) [a, b] = [b, a % b];
    const fraction = {numerator: remainder / a, denominator: denominator / a};
    return whole ? {form: 'mixed', whole, ...fraction} : {form: 'fraction', ...fraction};
}

/** All observations and the measurement increment are assessed by both admitted data projections. */
export function measurementDataNumberLabels(data: MeasurementDataProblem): string[] {
    return requiredNumberLabels([
        ...data.observations.map(({value}) => measurementQuantity(value * data.subdivisions, data.subdivisions)),
        measurementQuantity(1, data.subdivisions)
    ]);
}

export function measurementExtremaNumberLabels(data: MeasurementExtremaProblem): string[] {
    const d = data.subdivisions, relation = data.extremaRelation;
    const operands = [relation.shortest, relation.longest].map(value => measurementQuantity(value * d, d));
    return requiredNumberLabels([
        ...data.observations.map(({value}) => measurementQuantity(value * d, d)),
        measurementQuantity(1, d), measurementQuantity(relation.answer * d, d)
    ], [operands]);
}

/** Include required answers and actual arithmetic groups; exclude unused plot ticks. */
export function measurementLinePlotNumberLabels(data: MeasurementLinePlotFractionProblem): string[] {
    const d = data.denominator, q = (n: number) => measurementQuantity(n, d);
    const observations = data.observationNumerators.map(q);
    const quantities: RequiredNumberQuantity[] = [...observations, q(1)];
    const groups: RequiredNumberQuantity[][] = [];
    const relation = data.relation;
    if (relation.operation === 'addition') {
        quantities.push(q(relation.resultNumerator));
        groups.push(relation.operandNumerators.map(q));
    } else if (relation.operation === 'subtraction') {
        quantities.push(q(relation.resultNumerator));
        groups.push([q(relation.minuendNumerator), q(relation.subtrahendNumerator)]);
    } else if (relation.operation === 'multiplication') {
        quantities.push({form: 'integer', value: relation.frequency}, q(relation.resultNumerator));
        groups.push([q(relation.operandNumerator), {form: 'integer', value: relation.frequency}]);
    } else {
        quantities.push(q(relation.totalNumerator), q(relation.shareNumerator), {form: 'integer', value: relation.recipientCount});
        groups.push(observations, [q(relation.totalNumerator), {form: 'integer', value: relation.recipientCount}]);
    }
    return requiredNumberLabels(quantities, groups);
}
