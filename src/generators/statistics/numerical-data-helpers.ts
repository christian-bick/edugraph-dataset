import {isRecord as record} from '../../types/problem-guards/values.ts';
import {type NumericalDataBackboneInput, type NumericalDataBackbone, isNumericalDataRecordedValue,
    summarizeNumericalRecords, buildNumericalDataBackbone} from './numerical-data-core-helpers.ts';
import type {NumericalDataRelation, NumericalDataScalar, NumericalMiddle, NumericalMiddleProof,
    NumericalDataRecord, NumericalDataSummaryCore, NumericalMeanProof, NumericalMedianProof,
    NumericalQuartileProof, NumericalMadProof, NumericalIqrProof, NumericalSensitivityProof,
    NumericalDataProblem} from '../../types/problems.ts';
import {GeneratorValidationError} from '../../lib/errors.ts';
import {affineCoefficientArithmetic, equalAffineScalars, compareAffineScalars} from '../algebra/algebra-affine-helpers.ts';
import {number, abs, relation, dense, numericalQuadraticSpread} from '../../types/problem-guards/numerical-data.ts';

export type NumericalDataBuildInput = NumericalDataBackboneInput & Readonly<{
    relations: readonly [NumericalDataRelation['kind'], ...NumericalDataRelation['kind'][]];
    replacement?: Readonly<{recordId: string; value: NumericalDataScalar; referenceSource: 'documented-routine-value'}>;
}>;

const kinds: readonly NumericalDataRelation['kind'][] = ['arithmetic-mean', 'median', 'quartiles',
    'mean-absolute-deviation', 'interquartile-range', 'frequency-partition', 'sample-cardinality',
    'variable-recording', 'empirical-shape', 'observed-variability', 'criterion-backed-departure', 'single-record-replacement', 'data-range', 'quadratic-spread'];
const fail = (message: string): never => { throw new GeneratorValidationError('numerical-data', message); };
function makeMiddleProof(value: NumericalMiddle): NumericalMiddleProof {
    return {middle: value, arithmetic: value.centralValues.length === 1
        ? {kind: 'single-central-value', recordId: value.centralRecordIds[0], value: value.value}
        : {kind: 'central-pair-average', operands: [value.centralValues[0], value.centralValues[1]], divisor: 2, result: value.value}};
}
const makeMean = (records: readonly NumericalDataRecord[], summary: NumericalDataSummaryCore): NumericalMeanProof => ({
    kind: 'arithmetic-mean', recordIds: [records[0]!.id, ...records.slice(1).map(row => row.id)], sum: summary.sum,
    quotient: affineCoefficientArithmetic('division', summary.sum, number(summary.count))
});
const makeMedian = (summary: NumericalDataSummaryCore): NumericalMedianProof => ({kind: 'median', positional: makeMiddleProof(summary.median)});
const makeQuartiles = (summary: NumericalDataSummaryCore): NumericalQuartileProof => ({
    kind: 'quartiles', convention: summary.quartiles.convention,
    lowerHalf: makeMiddleProof(summary.quartiles.lowerHalf), upperHalf: makeMiddleProof(summary.quartiles.upperHalf)
});
const makeMad = (records: readonly NumericalDataRecord[], summary: NumericalDataSummaryCore): NumericalMadProof => ({
    kind: 'mean-absolute-deviation', center: summary.mean, deviations: summary.deviations.map((row, index) => ({
        recordId: row.recordId, subtraction: affineCoefficientArithmetic('subtraction', records[index]!.value, summary.mean),
        signedDifference: row.signedDifference, absoluteDifference: row.absoluteDifference
    })), absoluteDeviationSum: summary.absoluteDeviationSum,
    quotient: affineCoefficientArithmetic('division', summary.absoluteDeviationSum, number(summary.count))
});
const makeIqr = (summary: NumericalDataSummaryCore): NumericalIqrProof => ({kind: 'interquartile-range',
    quartiles: makeQuartiles(summary), subtraction: affineCoefficientArithmetic('subtraction', summary.quartiles.q3, summary.quartiles.q1)});

function makeSensitivity(backbone: NumericalDataBackbone, replacement: NonNullable<NumericalDataBuildInput['replacement']>): NumericalSensitivityProof {
    const original = backbone.records.find(row => row.id === replacement.recordId);
    if (!original || replacement.referenceSource !== 'documented-routine-value'
        || !isNumericalDataRecordedValue(replacement.value, backbone.study.attribute) || equalAffineScalars(replacement.value, original.value)) {
        return fail('A replacement must change one actual record on the original attribute domain and precision grid.');
    }
    const records = backbone.records.map(row => row.id === original.id ? {...row, value: replacement.value} : row);
    const modified = summarizeNumericalRecords(records);
    const change = (measure: 'mean' | 'median' | 'mad' | 'iqr') => {
        const before = measure === 'median' ? backbone.summary.median.value : backbone.summary[measure];
        const after = measure === 'median' ? modified.median.value : modified[measure];
        const difference = affineCoefficientArithmetic('subtraction', after, before);
        return {measure, difference, absoluteDifference: abs(difference.result)};
    };
    const mean = change('mean'), median = change('median'), mad = change('mad'), iqr = change('iqr');
    return {kind: 'single-record-replacement', recordId: original.id, originalValue: original.value, replacementValue: replacement.value,
        referenceSource: replacement.referenceSource, modified,
        modifiedProofs: [makeMean(records, modified), makeMedian(modified), makeMad(records, modified), makeIqr(modified)],
        changes: [{...mean, measure: 'mean'}, {...median, measure: 'median'}, {...mad, measure: 'mad'}, {...iqr, measure: 'iqr'}],
        centerChangeRelation: relation(mean.absoluteDifference, median.absoluteDifference), spreadChangeRelation: relation(mad.absoluteDifference, iqr.absoluteDifference)};
}

function makeProof(kind: NumericalDataRelation['kind'], backbone: NumericalDataBackbone,
    replacement: NumericalDataBuildInput['replacement']): NumericalDataRelation {
    const {records, summary} = backbone;
    switch (kind) {
        case 'arithmetic-mean': return makeMean(records, summary);
        case 'median': return makeMedian(summary);
        case 'quartiles': return makeQuartiles(summary);
        case 'mean-absolute-deviation': return makeMad(records, summary);
        case 'interquartile-range': return makeIqr(summary);
        case 'quadratic-spread': return numericalQuadraticSpread(summary);
        case 'data-range': {
            const {orderedRecordIds, minimum, maximum} = summary;
            const endpoints = (value: NumericalDataScalar) => records.filter(row => equalAffineScalars(row.value, value)).map(row => row.id);
            return {kind, orderedRecordIds, minimumRecordIds: endpoints(minimum), maximumRecordIds: endpoints(maximum),
                subtraction: affineCoefficientArithmetic('subtraction', maximum, minimum)};
        }
        case 'frequency-partition': {
            const classRow = (row: NumericalDataBackbone['frequencies'][number]) => ({frequencyId: row.id, recordIds: row.recordIds, count: row.count});
            return {kind, classes: [classRow(backbone.frequencies[0]), ...backbone.frequencies.slice(1).map(classRow)],
                histogramMemberships: backbone.plots.histogram.bins.map(row => ({binId: row.id, recordIds: row.recordIds, count: row.count})), totalCount: records.length};
        }
        case 'sample-cardinality': return {kind, enumeration: records.map((row, index) => ({recordId: row.id, ordinal: index + 1})), count: records.length};
        case 'variable-recording': return {kind, attributeId: backbone.study.attribute.id, incidences: records.map(row => ({
            recordId: row.id, unitId: row.unitId, occasionId: row.occasionId, attributeId: backbone.study.attribute.id,
            method: backbone.study.attribute.method, value: row.value}))};
        case 'empirical-shape': {
            const facts = backbone.shapeFacts, unequal = facts.reflections.find(row => row.count !== row.reflectedCount);
            return {kind, symmetry: unequal ? {kind: 'reflection-inequality', center: facts.midrange,
                frequencyId: unequal.frequencyId, reflectedValue: unequal.reflectedValue, reflectedFrequencyId: unequal.reflectedFrequencyId,
                firstCount: unequal.count, secondCount: unequal.reflectedCount}
                : {kind: 'reflection-equality', center: facts.midrange, pairs: facts.reflections.map(row => ({
                    frequencyId: row.frequencyId, reflectedFrequencyId: row.reflectedFrequencyId!, commonCount: row.count}))},
            maximumFrequencyIds: facts.maximumFrequencyIds, medianTailComparison: {left: facts.leftMedianExtent, right: facts.rightMedianExtent,
                relation: relation(facts.leftMedianExtent, facts.rightMedianExtent)}, gaps: facts.gaps};
        }
        case 'observed-variability': {
            const ordered = summary.orderedRecordIds.map(id => records.find(row => row.id === id)!);
            const index = ordered.findIndex((row, index) => index > 0 && compareAffineScalars(row.value, ordered[index - 1]!.value) > 0);
            if (index < 0) return fail('Observed variability requires an actual unequal pair.');
            const lower = ordered[index - 1]!, upper = ordered[index]!;
            return {kind, orderedRecordIds: [lower.id, upper.id], lower: lower.value, upper: upper.value,
                positiveDifference: affineCoefficientArithmetic('subtraction', upper.value, lower.value)};
        }
        case 'criterion-backed-departure': {
            const facts = backbone.departureFacts;
            if (!facts || facts.exceptionalRecordIds.length === 0) return fail('Departure evidence requires at least one actual separated record.');
            return {kind, facts, exceptionalRecordIds: [facts.exceptionalRecordIds[0]!, ...facts.exceptionalRecordIds.slice(1)]};
        }
        case 'single-record-replacement': return replacement ? makeSensitivity(backbone, replacement) : fail('A replacement descriptor is required.');
    }
}

/** Constructs mathematical certificates only; it never selects a learner task or a preferred statistic. */
export function buildNumericalDataProblem(input: NumericalDataBuildInput): NumericalDataProblem {
    try {
        if (!record(input) || !dense(input.relations) || input.relations.length === 0
            || input.relations.some(kind => !kinds.includes(kind as NumericalDataRelation['kind']))
            || new Set(input.relations).size !== input.relations.length
            || (input.relations.includes('single-record-replacement') !== (input.replacement !== undefined))
            || (input.replacement !== undefined && !record(input.replacement))) {
            return fail('Supply unique real relation kinds and a replacement descriptor exactly when its theorem is selected.');
        }
        const backbone = buildNumericalDataBackbone(input);
        const proofs = input.relations.map(kind => makeProof(kind, backbone, input.replacement));
        return {...backbone, relations: [proofs[0]!, ...proofs.slice(1)]};
    } catch (error) {
        if (error instanceof GeneratorValidationError) throw error;
        return fail('Expected readable source data and mathematical relation descriptors.');
    }
}
