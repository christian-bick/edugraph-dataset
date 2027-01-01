import {isRecord as record} from './values.ts';
import type {NumericalDataScalar, ExactCoefficientArithmetic, NumericalMiddle, NumericalDataSummaryCore,
    NumericalDataRecord, NumericalDepartureFacts, NumericalDataProblem, NumericalQuadraticSpreadProof} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {addAffineScalars, multiplyAffineScalars, equalAffineScalars, negateAffineScalar, compareAffineScalars, affineCoefficientArithmetic} from './algebra-affine.ts';
import {type NumericalDataBackbone, isNumericalDataRecordedValue, isNumericalDataSummary,
    isNumericalDataBackbone} from './numerical-data-core.ts';

/** Stop at the first hole; never expand an unknown nominal array length. */
export function dense(value: unknown, length?: number): value is unknown[] {
    if (!Array.isArray(value) || (length !== undefined && value.length !== length)) return false;
    for (let index = 0; index < value.length; index++) if (!Object.hasOwn(value, index)) return false;
    return true;
}
const same = (value: unknown, expected: NumericalDataScalar): boolean => isCanonicalSignedRational(value)
    && equalAffineScalars(value, expected);
const whole = (value: unknown, expected: number): boolean => typeof value === 'number'
    && Number.isSafeInteger(value) && !Object.is(value, -0) && value === expected;
const equalList = (value: unknown, expected: readonly unknown[]): boolean => dense(value, expected.length)
    && value.every((entry, index) => entry === expected[index]);
const idSet = (value: unknown, expected: readonly string[]): boolean => dense(value, expected.length)
    && new Set(value).size === expected.length && value.every(entry => typeof entry === 'string' && expected.includes(entry));
export const abs = (value: NumericalDataScalar): NumericalDataScalar => value.numerator < 0 ? negateAffineScalar(value) : value;
export const number = (value: number): NumericalDataScalar => ({numerator: value, denominator: 1});

export function numericalQuadraticSpread(summary: NumericalDataSummaryCore): NumericalQuadraticSpreadProof {
    const squares = summary.deviations.map(({recordId, signedDifference: difference}) => ({recordId, difference,
        square: multiplyAffineScalars(difference, difference)}));
    const squareSum = squares.reduce((sum, {square}) => addAffineScalars(sum, square), number(0));
    return {kind: 'quadratic-spread', squares, squareSum, quotient: affineCoefficientArithmetic('division', squareSum, number(summary.count))};
}
export const relation = (first: NumericalDataScalar, second: NumericalDataScalar): 'less' | 'equal' | 'greater' => {
    const order = compareAffineScalars(first, second);
    return order < 0 ? 'less' : order > 0 ? 'greater' : 'equal';
};

function work(value: unknown, operation: ExactCoefficientArithmetic['operation'], first: NumericalDataScalar,
    second: NumericalDataScalar, result: NumericalDataScalar): boolean {
    return record(value) && value.kind === 'binary' && value.operation === operation && dense(value.operands, 2)
        && same(value.operands[0], first) && same(value.operands[1], second) && same(value.result, result);
}

function middle(value: unknown, expected: NumericalMiddle): boolean {
    return record(value) && equalList(value.orderedRecordIds, expected.orderedRecordIds)
        && equalList(value.positions, expected.positions) && equalList(value.centralRecordIds, expected.centralRecordIds)
        && dense(value.centralValues, expected.centralValues.length)
        && value.centralValues.every((entry, index) => same(entry, expected.centralValues[index]!)) && same(value.value, expected.value);
}
function middleProof(value: unknown, expected: NumericalMiddle): boolean {
    if (!record(value) || !middle(value.middle, expected) || !record(value.arithmetic)) return false;
    const arithmetic = value.arithmetic;
    if (expected.centralValues.length === 1) return arithmetic.kind === 'single-central-value'
        && arithmetic.recordId === expected.centralRecordIds[0] && same(arithmetic.value, expected.value);
    const [first, second] = expected.centralValues;
    return arithmetic.kind === 'central-pair-average' && whole(arithmetic.divisor, 2) && same(arithmetic.result, expected.value)
        && dense(arithmetic.operands, 2) && ((same(arithmetic.operands[0], first) && same(arithmetic.operands[1], second))
            || (same(arithmetic.operands[1], first) && same(arithmetic.operands[0], second)));
}

function quartileProof(value: unknown, summary: NumericalDataSummaryCore): boolean {
    return record(value) && value.kind === 'quartiles' && value.convention === summary.quartiles.convention
        && middleProof(value.lowerHalf, summary.quartiles.lowerHalf) && middleProof(value.upperHalf, summary.quartiles.upperHalf);
}
function summaryProof(value: unknown, records: readonly NumericalDataRecord[], summary: NumericalDataSummaryCore): boolean {
    if (!record(value)) return false;
    switch (value.kind) {
        case 'arithmetic-mean': return idSet(value.recordIds, records.map(row => row.id)) && same(value.sum, summary.sum)
            && work(value.quotient, 'division', summary.sum, number(summary.count), summary.mean);
        case 'median': return middleProof(value.positional, summary.median);
        case 'quartiles': return quartileProof(value, summary);
        case 'interquartile-range': return quartileProof(value.quartiles, summary)
            && work(value.subtraction, 'subtraction', summary.quartiles.q3, summary.quartiles.q1, summary.iqr);
        case 'mean-absolute-deviation': {
            if (!same(value.center, summary.mean) || !same(value.absoluteDeviationSum, summary.absoluteDeviationSum)
                || !work(value.quotient, 'division', summary.absoluteDeviationSum, number(summary.count), summary.mad)
                || !dense(value.deviations, records.length)) return false;
            const seen = new Set<string>();
            return value.deviations.every(row => {
                if (!record(row) || typeof row.recordId !== 'string' || seen.has(row.recordId)) return false;
                seen.add(row.recordId);
                const index = records.findIndex(item => item.id === row.recordId);
                const expected = summary.deviations[index];
                return expected !== undefined && work(row.subtraction, 'subtraction', records[index]!.value, summary.mean, expected.signedDifference)
                    && same(row.signedDifference, expected.signedDifference) && same(row.absoluteDifference, expected.absoluteDifference);
            });
        }
        default: return false;
    }
}

/** Compare two distances without materializing an otherwise unstored wide difference. */
function distanceOrder(origin: NumericalDataScalar, first: NumericalDataScalar, second: NumericalDataScalar): number {
    const difference = (other: NumericalDataScalar): readonly [bigint, bigint] => {
        const n = BigInt(origin.numerator) * BigInt(other.denominator) - BigInt(other.numerator) * BigInt(origin.denominator);
        return [n < 0n ? -n : n, BigInt(origin.denominator) * BigInt(other.denominator)];
    };
    const [a, b] = difference(first), [c, d] = difference(second), order = a * d - c * b;
    return order < 0n ? -1 : order > 0n ? 1 : 0;
}
function departureProof(value: unknown, backbone: NumericalDataBackbone): value is NumericalDepartureFacts {
    const expected = backbone.departureFacts;
    if (!expected || !record(value) || !record(value.criterion)) return false;
    const criterion = value.criterion;
    if (criterion.kind !== expected.criterion.kind || criterion.referenceSource !== expected.criterion.referenceSource
        || !same(criterion.lower, expected.criterion.lower) || !same(criterion.upper, expected.criterion.upper)
        || !same(criterion.minimumSeparation, expected.criterion.minimumSeparation)
        || !idSet(value.ordinaryRecordIds, expected.ordinaryRecordIds) || !idSet(value.exceptionalRecordIds, expected.exceptionalRecordIds)
        || !dense(value.comparisons, expected.comparisons.length) || !dense(value.separations, expected.separations.length)) return false;
    const comparisons = new Set<string>(), separations = new Set<string>();
    if (!value.comparisons.every(row => {
        if (!record(row) || typeof row.recordId !== 'string' || comparisons.has(row.recordId)) return false;
        comparisons.add(row.recordId);
        const source = expected.comparisons.find(item => item.recordId === row.recordId);
        return source && row.lowerRelation === source.lowerRelation && row.upperRelation === source.upperRelation && row.outside === source.outside;
    })) return false;
    return value.separations.every(row => {
        if (!record(row) || typeof row.recordId !== 'string' || separations.has(row.recordId)) return false;
        separations.add(row.recordId);
        const source = backbone.records.find(item => item.id === row.recordId);
        const ordinary = backbone.records.find(item => item.id === row.nearestOrdinaryRecordId);
        const sourceFact = expected.separations.find(item => item.recordId === row.recordId);
        if (!source || !ordinary || !sourceFact || !expected.ordinaryRecordIds.includes(ordinary.id)
            || expected.ordinaryRecordIds.some(id => distanceOrder(source.value, ordinary.value, backbone.records.find(item => item.id === id)!.value) > 0)
            || !same(row.absoluteDifference, sourceFact.absoluteDifference) || row.thresholdRelation !== sourceFact.thresholdRelation) return false;
        const direct = affineCoefficientArithmetic('subtraction', source.value, ordinary.value);
        return work(row.subtraction, 'subtraction', source.value, ordinary.value, direct.result)
            || work(row.subtraction, 'subtraction', ordinary.value, source.value, negateAffineScalar(direct.result));
    });
}

function sensitivity(value: unknown, backbone: NumericalDataBackbone): boolean {
    if (!record(value) || value.referenceSource !== 'documented-routine-value' || typeof value.recordId !== 'string') return false;
    const original = backbone.records.find(row => row.id === value.recordId);
    if (!original || !same(value.originalValue, original.value) || !isNumericalDataRecordedValue(value.replacementValue, backbone.study.attribute)
        || same(value.replacementValue, original.value)) return false;
    const replacement = value.replacementValue;
    const records = backbone.records.map(row => row.id === original.id ? {...row, value: replacement} : row);
    if (!isNumericalDataSummary(value.modified, records) || !dense(value.modifiedProofs, 4) || !dense(value.changes, 4)) return false;
    const modified = value.modified, proofKinds = ['arithmetic-mean', 'median', 'mean-absolute-deviation', 'interquartile-range'];
    if (!value.modifiedProofs.every((proof, index) => record(proof) && proof.kind === proofKinds[index] && summaryProof(proof, records, modified))) return false;
    const measures = ['mean', 'median', 'mad', 'iqr'] as const;
    const measureValue = (summary: NumericalDataSummaryCore, measure: typeof measures[number]) => measure === 'median' ? summary.median.value : summary[measure];
    const changes = measures.map(measure => affineCoefficientArithmetic('subtraction', measureValue(modified, measure), measureValue(backbone.summary, measure)));
    return value.changes.every((row, index) => record(row) && row.measure === measures[index]
        && work(row.difference, 'subtraction', changes[index]!.operands[0], changes[index]!.operands[1], changes[index]!.result)
        && same(row.absoluteDifference, abs(changes[index]!.result)))
        && value.centerChangeRelation === relation(abs(changes[0]!.result), abs(changes[1]!.result))
        && value.spreadChangeRelation === relation(abs(changes[2]!.result), abs(changes[3]!.result));
}

function selectedProof(value: unknown, backbone: NumericalDataBackbone): boolean {
    if (!record(value)) return false;
    if (['arithmetic-mean', 'median', 'quartiles', 'mean-absolute-deviation', 'interquartile-range'].includes(String(value.kind))) {
        return summaryProof(value, backbone.records, backbone.summary);
    }
    switch (value.kind) {
        case 'quadratic-spread': {
            const expected = numericalQuadraticSpread(backbone.summary);
            const {squares, squareSum, quotient} = expected;
            return same(value.squareSum, squareSum) && work(value.quotient, 'division', squareSum, quotient.operands[1], quotient.result)
                && dense(value.squares, squares.length) && value.squares.every((row, index) => {
                    const target = squares[index]!;
                    return record(row) && row.recordId === target.recordId && same(row.difference, target.difference) && same(row.square, target.square);
                });
        }
        case 'data-range': {
            const {orderedRecordIds, minimum, maximum} = backbone.summary;
            const endpoints = (target: NumericalDataScalar) =>
                backbone.records.filter(row => equalAffineScalars(row.value, target)).map(row => row.id);
            return equalList(value.orderedRecordIds, orderedRecordIds) &&
                idSet(value.minimumRecordIds, endpoints(minimum)) && idSet(value.maximumRecordIds, endpoints(maximum)) &&
                work(value.subtraction, 'subtraction', maximum, minimum, affineCoefficientArithmetic('subtraction', maximum, minimum).result);
        }
        case 'frequency-partition': {
            if (!dense(value.classes, backbone.frequencies.length) || !dense(value.histogramMemberships, backbone.plots.histogram.bins.length)
                || !whole(value.totalCount, backbone.records.length)) return false;
            const seen = new Set<string>(), bins = new Set<string>();
            return value.classes.every(row => {
                if (!record(row) || typeof row.frequencyId !== 'string' || seen.has(row.frequencyId)) return false;
                seen.add(row.frequencyId);
                const source = backbone.frequencies.find(item => item.id === row.frequencyId);
                return source && whole(row.count, source.count) && idSet(row.recordIds, source.recordIds);
            }) && value.histogramMemberships.every(row => {
                if (!record(row) || typeof row.binId !== 'string' || bins.has(row.binId)) return false;
                bins.add(row.binId);
                const source = backbone.plots.histogram.bins.find(item => item.id === row.binId);
                return source && whole(row.count, source.count) && idSet(row.recordIds, source.recordIds);
            });
        }
        case 'sample-cardinality': {
            if (!whole(value.count, backbone.records.length) || !dense(value.enumeration, backbone.records.length)) return false;
            const ids = new Set<string>(), ordinals = new Set<number>();
            return value.enumeration.every(row => {
                if (!record(row) || typeof row.recordId !== 'string' || ids.has(row.recordId) || !backbone.records.some(item => item.id === row.recordId)
                    || typeof row.ordinal !== 'number' || !Number.isSafeInteger(row.ordinal) || row.ordinal < 1 || row.ordinal > backbone.records.length || ordinals.has(row.ordinal)) return false;
                ids.add(row.recordId); ordinals.add(row.ordinal); return true;
            });
        }
        case 'variable-recording': {
            if (value.attributeId !== backbone.study.attribute.id || !dense(value.incidences, backbone.records.length)) return false;
            const seen = new Set<string>();
            return value.incidences.every(row => {
                if (!record(row) || typeof row.recordId !== 'string' || seen.has(row.recordId)) return false;
                seen.add(row.recordId);
                const source = backbone.records.find(item => item.id === row.recordId);
                return source && row.unitId === source.unitId && row.occasionId === source.occasionId
                    && row.attributeId === backbone.study.attribute.id && row.method === backbone.study.attribute.method && same(row.value, source.value);
            });
        }
        case 'empirical-shape': {
            const facts = backbone.shapeFacts;
            if (!idSet(value.maximumFrequencyIds, facts.maximumFrequencyIds) || !record(value.medianTailComparison)
                || !same(value.medianTailComparison.left, facts.leftMedianExtent) || !same(value.medianTailComparison.right, facts.rightMedianExtent)
                || value.medianTailComparison.relation !== relation(facts.leftMedianExtent, facts.rightMedianExtent)
                || !dense(value.gaps, facts.gaps.length) || !record(value.symmetry) || !same(value.symmetry.center, facts.midrange)) return false;
            const seen = new Set<string>();
            if (!value.gaps.every(row => {
                if (!record(row) || typeof row.leftFrequencyId !== 'string' || seen.has(row.leftFrequencyId)) return false;
                seen.add(row.leftFrequencyId);
                const source = facts.gaps.find(item => item.leftFrequencyId === row.leftFrequencyId);
                return source && row.rightFrequencyId === source.rightFrequencyId && same(row.width, source.width);
            })) return false;
            const symmetry = value.symmetry;
            if (symmetry.kind === 'reflection-inequality') {
                const source = facts.reflections.find(row => row.frequencyId === symmetry.frequencyId);
                return source !== undefined && source.count !== source.reflectedCount && same(symmetry.reflectedValue, source.reflectedValue)
                    && symmetry.reflectedFrequencyId === source.reflectedFrequencyId && whole(symmetry.firstCount, source.count) && whole(symmetry.secondCount, source.reflectedCount);
            }
            if (symmetry.kind !== 'reflection-equality' || !dense(symmetry.pairs, facts.reflections.length)) return false;
            const frequencies = new Set<string>();
            return symmetry.pairs.every(row => {
                if (!record(row) || typeof row.frequencyId !== 'string' || frequencies.has(row.frequencyId)) return false;
                frequencies.add(row.frequencyId);
                const source = facts.reflections.find(item => item.frequencyId === row.frequencyId);
                return source && source.reflectedFrequencyId !== null && source.count === source.reflectedCount
                    && row.reflectedFrequencyId === source.reflectedFrequencyId && whole(row.commonCount, source.count);
            });
        }
        case 'observed-variability': {
            if (!dense(value.orderedRecordIds, 2)) return false;
            const ids = value.orderedRecordIds;
            const lower = backbone.records.find(row => row.id === ids[0]);
            const upper = backbone.records.find(row => row.id === ids[1]);
            if (!lower || !upper || compareAffineScalars(lower.value, upper.value) >= 0 || !same(value.lower, lower.value) || !same(value.upper, upper.value)) return false;
            const difference = affineCoefficientArithmetic('subtraction', upper.value, lower.value);
            return work(value.positiveDifference, 'subtraction', upper.value, lower.value, difference.result);
        }
        case 'criterion-backed-departure': return departureProof(value.facts, backbone) && value.facts.exceptionalRecordIds.length > 0
            && idSet(value.exceptionalRecordIds, value.facts.exceptionalRecordIds);
        case 'single-record-replacement': return sensitivity(value, backbone);
        default: return false;
    }
}

/** Total semantic guard: ordered mathematical positions stay ordered, ID-keyed certificates may be permuted. */
export function isNumericalDataProblem(value: unknown): value is NumericalDataProblem {
    try {
        if (!record(value)) return false;
        const relations = value.relations;
        if (!isNumericalDataBackbone(value) || !dense(relations) || relations.length === 0) return false;
        const seen = new Set<unknown>();
        return relations.every(proof => {
            if (!record(proof) || seen.has(proof.kind)) return false;
            seen.add(proof.kind);
            return selectedProof(proof, value);
        });
    } catch { return false; }
}
