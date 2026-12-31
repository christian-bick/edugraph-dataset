import {Area, Scope} from 'edugraph-ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {ArithmeticOperation} from '../../../types/problems.ts';

type Value = {numerator: number; denominator: number};
export type MeasurementFractionSample =
    | {operation: 'addition'; first: Value; second: Value; answer: Value}
    | {operation: 'subtraction'; first: Value; second: Value; answer: Value}
    | {operation: 'multiplication'; groupCount: number; measured: Value; answer: Value}
    | {operation: 'division'; total: Value; groupCount: number; answer: Value};

const reducedEighths = (numerator: number): Value => {
    let denominator = 8;
    while (denominator > 1 && numerator % 2 === 0) {
        numerator /= 2;
        denominator /= 2;
    }
    return {numerator, denominator};
};

const pairs = [[1, 2], [1, 6], [3, 2], [5, 2]] as const;
export const measurementFractionRows: Record<ArithmeticOperation, readonly MeasurementFractionSample[]> = {
    addition: pairs.map(([first, second]) => ({operation: 'addition', first: reducedEighths(first),
        second: reducedEighths(second), answer: reducedEighths(first + second)})),
    subtraction: pairs.map(([answer, second]) => ({operation: 'subtraction', first: reducedEighths(answer + second),
        second: reducedEighths(second), answer: reducedEighths(answer)})),
    multiplication: ([[2, 2], [3, 2], [3, 1]] as const).map(([groupCount, measured]) => ({operation: 'multiplication', groupCount,
        measured: reducedEighths(measured), answer: reducedEighths(groupCount * measured)})),
    division: ([[2, 1], [2, 2], [3, 1], [3, 2]] as const).map(([groupCount, answer]) => ({operation: 'division', groupCount,
        total: reducedEighths(groupCount * answer), answer: reducedEighths(answer)}))
};

const written = ({numerator, denominator}: Value): RequiredNumberQuantity => denominator === 1
    ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator};
export const measurementFractionAreas = [[Area.Addition, 'addition'], [Area.Subtraction, 'subtraction'],
    [Area.Multiplication, 'multiplication'], [Area.Division, 'division']] as const;
export type MeasurementFractionProfile = {kind: 'fraction'; labels: string[]};

function claims(sample: MeasurementFractionSample) {
    if ('first' in sample) {
        const operands = [written(sample.first), written(sample.second)];
        return requiredNumberLabels([...operands, written(sample.answer)], [operands]);
    }
    const operand = sample.operation === 'division' ? sample.total : sample.measured;
    return requiredNumberLabels([written(operand), written(sample.answer), {form: 'integer', value: sample.groupCount}]);
}

export function measurementFractionRowsFor(operation: ArithmeticOperation, profile: MeasurementFractionProfile) {
    const key = JSON.stringify(profile.labels);
    return measurementFractionRows[operation].filter(sample => JSON.stringify(fractionLabels(sample)) === key);
}

const fractionLabels = (sample: MeasurementFractionSample): string[] =>
    [...new Set([Scope.FractionNumbers, Scope.ProperFractions, ...claims(sample)])].sort();
export const measurementFractionProfiles = [...new Map(Object.values(measurementFractionRows).flat()
    .map(sample => {
        const labels = fractionLabels(sample);
        return [JSON.stringify(labels), {kind: 'fraction', labels} as MeasurementFractionProfile] as const;
    })).values()];

// All subtraction rows share one profile, so its mass is dictated by the
// three matching addition rows. The other blended-operation profiles have one row per operation.
export const measurementFractionMass = (profile: MeasurementFractionProfile) =>
    Math.min(...measurementFractionAreas.map(([, operation]) => measurementFractionRowsFor(operation, profile).length)
        .filter(count => count > 0));

// Integer and decimal choices support every operation. A fraction needs a matching row.
export const measurementNumberProfiles = [
    [[Scope.IntegerNumbers], 'integer', 1],
    [[Scope.DecimalNumbers], 'decimal', 1],
    ...measurementFractionProfiles.map(profile => [profile.labels, profile, measurementFractionMass(profile)] as const)
] as const;

export function measurementNumberChoicesFor(operation: ArithmeticOperation) {
    return measurementNumberProfiles
        .filter(([, value]) => typeof value === 'string' || measurementFractionRowsFor(operation, value).length > 0)
        .map(([labels]) => labels);
}
