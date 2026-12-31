import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {euroDenominationPair} from '../../../types/euro-denomination.ts';
import {type NumericConversionPair, poweredConversionPairs} from '../../../types/numeric-conversion-pairs.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {GenericUnitScaleRelationProblem, MeasurementConversionPair,
    MeasurementConversionValuesProblem, UnitEquivalencePair, UnitEquivalenceProblem} from '../../../types/problems.ts';
import {getMeasurementUnitPresentation, formatUnitEquivalence} from '../../helpers/measurement-conversion.ts';
import {formatConversionHundredths} from './measure-conversion-helpers.ts';
import {MeasureConversionToSmallerView, MeasureConversionBidirectionalView,
    MeasureConversionDerivationView} from './measure-conversion-view.tsx';

const pairs = [
    {id: 'kilometer-meter', quantityKind: 'length', scalingKind: 'magnitude', largerUnit: 'kilometer', smallerUnit: 'meter', factor: 1000},
    {id: 'meter-centimeter', quantityKind: 'length', scalingKind: 'magnitude', largerUnit: 'meter', smallerUnit: 'centimeter', factor: 100},
    {id: 'kilogram-gram', quantityKind: 'weight', scalingKind: 'magnitude', largerUnit: 'kilogram', smallerUnit: 'gram', factor: 1000},
    {id: 'pound-ounce', quantityKind: 'weight', scalingKind: 'factor', largerUnit: 'pound', smallerUnit: 'ounce', factor: 16},
    {id: 'liter-milliliter', quantityKind: 'liquid-volume', scalingKind: 'magnitude', largerUnit: 'liter', smallerUnit: 'milliliter', factor: 1000},
    {id: 'hour-minute', quantityKind: 'time', scalingKind: 'factor', largerUnit: 'hour', smallerUnit: 'minute', factor: 60},
    {id: 'minute-second', quantityKind: 'time', scalingKind: 'factor', largerUnit: 'minute', smallerUnit: 'second', factor: 60}
] as const satisfies readonly MeasurementConversionPair[];

const single = (pair: UnitEquivalencePair, start = 2): UnitEquivalenceProblem => ({
    kind: 'unit-equivalence', pair, equivalent: {largerValue: start, smallerValue: start * pair.factor}
});

function values(pair: NumericConversionPair, numberKind: 'integer' | 'decimal',
    quantities: readonly [number, number] = numberKind === 'decimal' ? [125, 225] : [200, 300]): MeasurementConversionValuesProblem {
    return {pair, numericExamples: {numberKind, equalities: [
        {largerHundredths: quantities[0]!, smallerHundredths: quantities[0]! * pair.factor},
        {largerHundredths: quantities[1]!, smallerHundredths: quantities[1]! * pair.factor}
    ]}};
}

describe('powered and currency conversions', () => {
    it.each([
        ['square-meter-square-centimeter', 'm²', 'cm²', 2, '10,000'],
        ['cubic-meter-cubic-centimeter', 'm³', 'cm³', 3, '1,000,000']
    ] as const)('derives the exact factor for %s before performing both conversions', (id, larger, smaller, dimension, factor) => {
        const data = values(poweredConversionPairs[id], 'decimal', [25, 40]);
        const question = renderValues(data, false);
        const solution = renderValues(data, true);
        expect(question).toContain('1 m = 100 cm');
        expect(question).toContain(`1 ${larger} = (100 cm)<sup>${dimension}</sup>`);
        expect(question).toContain(`? ${larger}`);
        expect(question).toContain(`? ${smaller}`);
        expect(question).not.toContain(` = ${factor} ${smaller}`);
        expect(solution).toContain(` = ${factor} ${smaller}`);
        expect(solution).toContain(`0.25 × ${factor} = ${dimension === 2 ? '2,500' : '250,000'}`);
        expect(solution).toContain(`${dimension === 2 ? '4,000' : '400,000'} ÷ ${factor} = 0.4`);
    });

    it('preserves both euro decimal places and gives integral cent amounts', () => {
        const data = values(euroDenominationPair, 'decimal', [185, 320]);
        const question = renderValues(data, false);
        const solution = renderValues(data, true);
        expect(question).toContain('1 euro = 100 cents');
        expect(question).toContain('1.85 €');
        expect(question).toContain('320 ct');
        expect(question).toContain('? €');
        expect(solution).toContain('1.85 euros = 185 cents');
        expect(solution).toContain('320 cents = 3.20 euros');
    });

    it('rejects a forged linear factor and any unequal cent value', () => {
        const area = values(poweredConversionPairs['square-meter-square-centimeter'], 'decimal', [25, 40]);
        const wrongArea = {...area, pair: {...area.pair, factor: 100}} as MeasurementConversionValuesProblem;
        const currency = values(euroDenominationPair, 'decimal', [185, 320]);
        const [first, second] = currency.numericExamples.equalities;
        const wrongCurrency = {...currency, numericExamples: {...currency.numericExamples,
            equalities: [{...first, smallerHundredths: first.smallerHundredths - 1}, second] as const}};
        expect(() => renderValues(wrongArea, true)).toThrow('numeric equalities must agree');
        expect(() => renderValues(wrongCurrency, true)).toThrow('numeric equalities must agree');
    });
});

function renderSingle(data: UnitEquivalenceProblem, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'measure-conversion-to-smaller'> = {
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-to-smaller',
        targetLabels: [], isSolutionView, seed: 17
    };
    return renderToStaticMarkup(<MeasureConversionToSmallerView payload={payload} />);
}

function renderValues(data: MeasurementConversionValuesProblem, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'measure-conversion-bidirectional'> = {
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-bidirectional',
        targetLabels: [], isSolutionView, seed: 17
    };
    return renderToStaticMarkup(<MeasureConversionBidirectionalView payload={payload} />);
}

function renderDerivation(data: GenericUnitScaleRelationProblem | UnitEquivalenceProblem,
    isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'measure-conversion-derivation'> = {
        problem: {type: 'measurement', data, labels: []}, viewId: 'measure-conversion-derivation',
        targetLabels: [], isSolutionView, seed: 17
    };
    return renderToStaticMarkup(<MeasureConversionDerivationView payload={payload} />);
}

const visible = (markup: string): string => markup.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

describe('fixed measurement conversion tasks', () => {
    it.each(pairs)('keeps the one-way task and withholds its answer for $id', pair => {
        for (const start of [2, 9]) {
            const data = single(pair, start);
            const question = visible(renderSingle(data, false));
            const solution = visible(renderSingle(data, true));
            const factor = formatConversionHundredths(pair.factor * 100);
            const result = formatConversionHundredths(start * pair.factor * 100);
            expect(question).toContain('Convert to a smaller unit');
            expect(question).toContain(`${start} × ${factor} = ?`);
            expect(question).not.toContain(`${start} × ${factor} = ${result}`);
            expect(question).not.toContain('Convert in both directions');
            expect(solution).toContain(`${start} × ${factor} = ${result}`);
            expect(renderSingle(data, false)).toBe(renderSingle(data, false));
        }
    });

    it.each(pairs)('retains standard-unit derivation evidence for $id', pair => {
        const data = single(pair);
        const question = visible(renderDerivation(data, false));
        const solution = visible(renderDerivation(data, true));
        expect(question).toContain('Derive a unit-size relation');
        expect(question).toContain('Common-quantity evidence');
        expect(question).toContain(`1 ${getMeasurementUnitPresentation(pair.largerUnit).singular} = ?`);
        expect(question).not.toContain(formatUnitEquivalence(pair));
        expect(solution).toContain(formatUnitEquivalence(pair));
        expect(solution).toContain('Dividing both counts by 2');
        expect(question).not.toContain('Convert in both directions');
    });

    it('derives 100 cents in one euro from the given equal amount', () => {
        const data = single(euroDenominationPair, 3);
        const question = visible(renderDerivation(data, false));
        const solution = visible(renderDerivation(data, true));
        expect(question).toContain('Derive a denomination relation');
        expect(question).toContain('3 euros = 300 cents');
        expect(question).toContain('1 euro = ? cents');
        expect(question).not.toContain('1 euro = 100 cents');
        expect(solution).toContain('Dividing both counts by 3 gives 1 euro = 100 cents');
        expect(solution).toContain('One euro is worth 100 times as much as one cent');
        expect(visible(renderSingle(data, false))).toContain('Convert 3 euros to cents');
        expect(visible(renderSingle(data, true))).toContain('3 euros = 300 cents');
    });

    it.each(pairs)('retains both decimal conversion directions for $id', pair => {
        const data = values(pair, 'decimal');
        const question = visible(renderValues(data, false));
        const solution = visible(renderValues(data, true));
        const larger = getMeasurementUnitPresentation(pair.largerUnit);
        const smaller = getMeasurementUnitPresentation(pair.smallerUnit);
        const firstResult = formatConversionHundredths(125 * pair.factor);
        const secondSource = formatConversionHundredths(225 * pair.factor);
        const factor = formatConversionHundredths(pair.factor * 100);
        expect(question).toContain('Convert in both directions');
        expect(question).toContain(`1.25 ${larger.symbol}`);
        expect(question).toContain(`${secondSource} ${smaller.symbol}`);
        expect(question).toContain(`1.25 × ${factor} = ?`);
        expect(question).not.toContain(`${firstResult} ${smaller.symbol}`);
        expect(question).not.toContain(`2.25 ${larger.symbol}`);
        expect(solution).toContain(`1.25 × ${factor} = ${firstResult}`);
        expect(solution).toContain(`${secondSource} ÷ ${factor} = 2.25`);
        expect(solution).toContain('Multiply by');
        expect(solution).toContain('divide by');
        expect(renderValues(data, true)).toBe(renderValues(data, true));
    });

    it.each(pairs)('keeps integer values integral in both directions for $id', pair => {
        const data = values(pair, 'integer');
        const solution = visible(renderValues(data, true));
        const factor = formatConversionHundredths(pair.factor * 100);
        expect(solution).toContain(`2 × ${factor} = ${formatConversionHundredths(200 * pair.factor)}`);
        expect(solution).toContain(`${formatConversionHundredths(300 * pair.factor)} ÷ ${factor} = 3`);
        expect(solution).not.toContain('2.00');
    });

    it('preserves generic equal-length derivation for all eight scale configurations', () => {
        for (const largeUnitCount of [3, 4, 5, 6]) {
            for (const unitsPerLarge of [2, 3]) {
                const data = {largeUnitCount, unitsPerLarge, smallUnitCount: largeUnitCount * unitsPerLarge};
                const question = visible(renderDerivation(data, false));
                const solution = visible(renderDerivation(data, true));
                expect(question).toContain('Find the scale factor from large-unit counts to small-unit counts');
                expect(question).toContain('explain which unit size needs more units.');
                expect(question).toContain(`${largeUnitCount} × □ = ${data.smallUnitCount}`);
                expect(question).not.toContain(`${largeUnitCount} × ${unitsPerLarge} = ${data.smallUnitCount}`);
                expect(question).toContain('Conclusion: ______ units need a larger count.');
                expect(question).not.toContain('Smaller units need a larger count:');
                expect(solution).toContain(`Smaller units need a larger count: ${data.smallUnitCount} &gt; ${largeUnitCount}.`);
                expect(solution).toContain(`${largeUnitCount} × ${unitsPerLarge} = ${data.smallUnitCount}`);
            }
        }
    });

    it('requires the fixed leaf payload instead of dispatching on optional examples', () => {
        const rows = single(pairs[0]);
        const numeric = values(pairs[0], 'decimal');
        expect(() => renderSingle(numeric as never, false)).toThrow('kind');
        expect(() => renderValues(rows as never, false)).toThrow('numericExamples');
        expect(() => renderDerivation(numeric as never, false)).toThrow('kind');
        expect(visible(renderSingle({...rows, ...numeric} as never, false))).toContain('Convert to a smaller unit');
        expect(visible(renderSingle({...rows, ...numeric} as never, false))).not.toContain('Convert in both directions');
    });

    it('rejects inconsistent data at every fixed entry before rendering', () => {
        const rows = single(pairs[0]);
        expect(() => renderSingle({...rows, equivalent: {...rows.equivalent, smallerValue: rows.equivalent.smallerValue + 1}}, false)).toThrow('must agree');
        expect(() => renderDerivation({...rows, pair: {...rows.pair, factor: 100}}, false)).toThrow('must agree');
        const euros = single(euroDenominationPair, 3);
        expect(() => renderDerivation({...euros, pair: {...euroDenominationPair, factor: 60}} as never, false)).toThrow('must agree');
        expect(() => renderDerivation({largeUnitCount: 4, unitsPerLarge: 2, smallUnitCount: 9}, false)).toThrow('must agree');
        const numeric = values(pairs[5], 'decimal');
        const examples = numeric.numericExamples;
        for (const equalities of [
            [examples.equalities[0], examples.equalities[0]],
            [{...examples.equalities[0], smallerHundredths: 7501}, examples.equalities[1]]
        ]) expect(() => renderValues({...numeric, numericExamples: {...examples, equalities: equalities as never}}, false))
            .toThrow('must agree');
    });
});
