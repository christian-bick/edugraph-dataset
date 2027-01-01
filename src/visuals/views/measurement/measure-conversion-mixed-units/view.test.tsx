import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {measurementConversionPairSeeds} from '../../../../generators/measurement/helpers.ts';
import type {MeasurementConversionValuesProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {formatConversionHundredths} from '../measure-conversion-helpers.ts';
import {MeasureConversionMixedUnitsCore} from './view.tsx';

it.each([
    ['kilometer-meter', 350, 205, 'km', 'm', 50],
    ['hour-minute', 350, 225, 'hr', 'min', 15],
    ['liter-milliliter', 350, 205, 'L', 'mL', 50]
] as const)('shows both task directions and uses exact remainders for %s', (pairId, high, low, large, small, remainder) => {
    const pair = measurementConversionPairSeeds[pairId];
    const record = (largerHundredths: number) => ({largerHundredths, smallerHundredths: largerHundredths * pair.factor});
    const data: MeasurementConversionValuesProblem = {pair, numericExamples: {numberKind: 'decimal', equalities: [record(low), record(high)]}};
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<MeasureConversionMixedUnitsCore payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-mixed-units',
        targetLabels: [], seed: 1, isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('single-unit-given');
    expect(q).toContain('mixed-unit-given');
    expect(q).toContain(`2 ${large} ${remainder} ${small}`);
    expect(q).toContain(`3.5 ${large} = ${formatConversionHundredths(high * pair.factor)} ${small}`);
    expect(q).not.toContain('mixed-unit-worked');
    expect(q).toContain(`_____ ${large} _____ ${small}`);
    expect(s).toContain('mixed-unit-worked');
    expect(s).toContain('single-unit-worked');
    expect(s).toContain(`2 ${large} ${remainder} ${small} = ${formatConversionHundredths(low * pair.factor)} ${small}`);
    expect(s).not.toContain('_____');
});

it('also projects a valid existing nonmixed numeric example', () => {
    const pair = measurementConversionPairSeeds['hour-minute'];
    const data: MeasurementConversionValuesProblem = {pair, numericExamples: {numberKind: 'decimal', equalities: [
        {largerHundredths: 101, smallerHundredths: 6060}, {largerHundredths: 50, smallerHundredths: 3000}
    ]}};
    const result = renderToStaticMarkup(<MeasureConversionMixedUnitsCore payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-mixed-units',
        targetLabels: [], seed: 1, isSolutionView: true
    }} />);
    expect(result).toContain('1 hr 0.6 min');
    expect(result).toContain('0 hr 30 min');
});

it('rejects a mixed measure whose supplied remainder does not match the equality', () => {
    const pair = measurementConversionPairSeeds['hour-minute'];
    const data: MeasurementConversionValuesProblem = {pair, numericExamples: {numberKind: 'decimal', equalities: [
        {largerHundredths: 125, smallerHundredths: 7500, mixedParts: {wholeLarger: 1, remainderSmallerHundredths: 1500}},
        {largerHundredths: 275, smallerHundredths: 16500, mixedParts: {wholeLarger: 2, remainderSmallerHundredths: 4000}}
    ]}};
    expect(() => renderToStaticMarkup(<MeasureConversionMixedUnitsCore payload={{
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-mixed-units',
        targetLabels: [], seed: 1, isSolutionView: true
    }} />)).toThrow(ViewValidationError);
});
