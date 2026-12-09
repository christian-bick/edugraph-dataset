import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {MeasurementReportingLimitProblem} from '../../../../types/measurement-reporting-problems.ts';
import {isMeasurementReportingLimit} from '../../../../types/problem-guards/measurement-reporting.ts';
import {MeasurementPrecisionChoiceCore as View} from './view.tsx';

const mass: MeasurementReportingLimitProblem = {
    kind: 'measurement-reporting-limit', unit: 'kg', reading: {coefficient: 2367, places: 3},
    uncertainty: {coefficient: 2, places: 2}, report: {coefficient: 237, places: 2},
    candidates: {lower: {coefficient: 236, places: 2}, upper: {coefficient: 237, places: 2},
        coarser: {coefficient: 24, places: 1}, finer: {coefficient: 2360, places: 3}}
};
const temperature: MeasurementReportingLimitProblem = {
    kind: 'measurement-reporting-limit', unit: '°C', reading: {coefficient: 1998, places: 2},
    uncertainty: {coefficient: 3, places: 1}, report: {coefficient: 200, places: 1},
    candidates: {lower: {coefficient: 199, places: 1}, upper: {coefficient: 200, places: 1},
        coarser: {coefficient: 20, places: 0}, finer: {coefficient: 2000, places: 2}}
};

it.each([
    {data: mass, instrument: 'Parcel on an electronic scale', value: '2.367', final: '(2.37 ± 0.02)', fine: '2.360', increment: '0.01 kg'},
    {data: temperature, instrument: 'Digital thermometer with a metal probe', value: '19.98', final: '(20.0 ± 0.3)', fine: '20.00', increment: '0.1 °C'}
])('requires the reported reading and preserves trailing digits for $data.unit', ({data, instrument, value, final, fine, increment}) => {
    for (const source of ['instrument', 'record'] as const) {
        const question = renderToStaticMarkup(<View data={data} source={source} seed={7} answer={false}/>);
        const solution = renderToStaticMarkup(<View data={data} source={source} seed={7} answer/>);
        expect(question).not.toContain(final);
        expect(question).toContain(fine);
        expect(question.split(value)).toHaveLength(2);
        expect(question.includes('<svg')).toBe(source === 'instrument');
        expect(question.includes(instrument)).toBe(source === 'instrument');
        expect(question.includes('Recorded ')).toBe(source === 'record');
        expect(solution).toContain(final);
        expect(solution).toContain(increment);
        expect(solution).toContain('closer to the reading');
    }
});

it.each([{}, {...mass, unit: 'g'}, {...mass, report: mass.candidates.lower},
    {...mass, uncertainty: {places: 2, coefficient: 0}}, {...mass, reading: {coefficient: 2365, places: 3}},
    {...mass, candidates: {...mass.candidates, coarser: mass.candidates.upper}},
    {...mass, candidates: {...mass.candidates, finer: mass.reading}}, {...mass, candidates: null}
])('rejects inconsistent decimal and candidate evidence', data => {
    expect(isMeasurementReportingLimit(data)).toBe(false);
    expect(() => renderToStaticMarkup(<View data={data as MeasurementReportingLimitProblem} source="record" seed={1} answer/>)).toThrow();
});

it('rejects an unsupported measurement source', () => {
    expect(() => renderToStaticMarkup(<View data={mass} source={undefined} seed={1} answer/>)).toThrow('measurement record');
});
