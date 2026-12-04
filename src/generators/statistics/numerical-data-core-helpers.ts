import type {NumericalDataStudy, NumericalDataProblem, SignedRationalAxis, NumericalDataScalar,
    NumericalDepartureCriterion, NumericalDataRecord, NumericalDataSummaryCore,
    NumericalFrequency} from '../../types/problems.ts';
import {GeneratorValidationError} from '../../lib/errors.ts';
import {withAlgebraValidation} from '../algebra/algebra-validation.ts';
import {fail, summarize, key, copy, cmp, type NumericalDataBackbone, fields, validRecords,
    studyMatches, axis, dense, scalar, criterion, difference, same, position, num,
    histogramMember, shapeFacts, departure, isNumericalDataBackbone} from '../../types/problem-guards/numerical-data-core.ts';

export type NumericalDataBackboneInput = Readonly<{
    study: NumericalDataStudy;
    records: NumericalDataProblem['records'];
    axes: Readonly<{value: SignedRationalAxis; count: SignedRationalAxis}>;
    histogramEdges: readonly [NumericalDataScalar, NumericalDataScalar, ...NumericalDataScalar[]];
    quartileConvention: 'median-of-halves-excluding-odd-center';
    whiskerConvention: 'observed-minimum-maximum';
    departureCriterion: NumericalDepartureCriterion | null;
}>;
function validated<T>(build: () => T): T {
    try { return withAlgebraValidation('numerical-data', build)(); }
    catch (error) {
        if (error instanceof GeneratorValidationError) throw error;
        throw new GeneratorValidationError('numerical-data', 'Expected readable canonical source data and mathematical relations.');
    }
}

export function summarizeNumericalRecords(records: readonly NumericalDataRecord[]): NumericalDataSummaryCore {
    return validated(() => summarize(records));
}
function frequencies(records: readonly NumericalDataRecord[]): [NumericalFrequency, ...NumericalFrequency[]] {
    const groups = new Map<string, {value: NumericalDataScalar; ids: string[]}>();
    records.forEach(row => { const id = key(row.value), old = groups.get(id); if (old) old.ids.push(row.id); else groups.set(id, {value: copy(row.value), ids: [row.id]}); });
    const result = [...groups.values()].sort((a, b) => cmp(a.value, b.value)).map((row, index): NumericalFrequency => ({id: `frequency-${index + 1}`, value: row.value, recordIds: [row.ids[0]!, ...row.ids.slice(1)], count: row.ids.length}));
    return [result[0]!, ...result.slice(1)];
}

function buildBackbone(input: NumericalDataBackboneInput): NumericalDataBackbone {
    if (!fields(input, ['study', 'records', 'axes', 'histogramEdges', 'quartileConvention', 'whiskerConvention', 'departureCriterion'])
        || !validRecords(input.records) || !studyMatches(input.study, input.records) || !fields(input.axes, ['value', 'count'])
        || !axis(input.axes.value) || !axis(input.axes.count) || input.axes.count.minimum.numerator !== 0 || input.axes.count.zeroIndex !== 0
        || !dense(input.histogramEdges, 2) || !input.histogramEdges.every(scalar)
        || input.quartileConvention !== 'median-of-halves-excluding-odd-center' || input.whiskerConvention !== 'observed-minimum-maximum'
        || input.departureCriterion !== null && !criterion(input.departureCriterion)) return fail('Expected coherent study, records, conventions and complete plotting scales.');
    const width = difference(input.histogramEdges[1], input.histogramEdges[0]);
    if (width.numerator <= 0 || !input.histogramEdges.slice(1).every((edge, index) => same(difference(edge, input.histogramEdges[index]!), width))) return fail('Histogram edges must increase with one positive exact width.');
    const records = input.records.map(row => ({...row, value: copy(row.value)}));
    const summary = summarizeNumericalRecords(records), classes = frequencies(records);
    const dots = classes.flatMap(row => row.recordIds.map((recordId, index) => ({recordId, frequencyId: row.id,
        valueLocation: position(row.value, input.axes.value), stackOrdinal: index + 1, stackLocation: position(num(index + 1), input.axes.count)})));
    const bins = input.histogramEdges.slice(1).map((upper, index) => {
        const lower = input.histogramEdges[index]!, last = index === input.histogramEdges.length - 2;
        const members = records.filter(row => histogramMember(row.value, lower, upper, last)).map(row => row.id);
        return {id: `bin-${index + 1}`, lower: copy(lower), upper: copy(upper), lowerClosed: true as const, upperClosed: last, recordIds: members,
            count: members.length, left: position(lower, input.axes.value), right: position(upper, input.axes.value), top: position(num(members.length), input.axes.count)};
    });
    const valueAxis = input.axes.value, countAxis = input.axes.count;
    const cloneAxis = (source: SignedRationalAxis): SignedRationalAxis => ({minimum: copy(source.minimum), maximum: copy(source.maximum), step: copy(source.step), ticks: source.ticks.map(copy), zeroIndex: source.zeroIndex});
    const result: NumericalDataBackbone = {kind: 'numerical-data', study: structuredClone(input.study), records: [records[0]!, records[1]!, records[2]!, records[3]!, ...records.slice(4)],
        summary, frequencies: classes, plots: {valueAxis: cloneAxis(valueAxis), countAxis: cloneAxis(countAxis), dots,
            histogram: {convention: 'equal-width-left-closed-right-open-final-right-closed', width, bins: [bins[0]!, ...bins.slice(1)]},
            box: {quartileConvention: input.quartileConvention, whiskerConvention: input.whiskerConvention,
                minimum: position(summary.minimum, valueAxis), q1: position(summary.quartiles.q1, valueAxis), median: position(summary.median.value, valueAxis),
                q3: position(summary.quartiles.q3, valueAxis), maximum: position(summary.maximum, valueAxis)}},
        shapeFacts: shapeFacts(classes, summary), departureFacts: input.departureCriterion === null ? null : departure(records, input.departureCriterion)};
    if (!isNumericalDataBackbone(result)) return fail('The complete numerical-data relations are not coherent.');
    return result;
}

export function buildNumericalDataBackbone(input: NumericalDataBackboneInput): NumericalDataBackbone {
    return validated(() => buildBackbone(input));
}

export type {NumericalDataBackbone} from '../../types/problem-guards/numerical-data-core.ts';
export {isNumericalDataSummary} from '../../types/problem-guards/numerical-data-core.ts';
export {isNumericalDataRecordedValue} from '../../types/problem-guards/numerical-data-core.ts';
export {isNumericalDataBackbone} from '../../types/problem-guards/numerical-data-core.ts';
