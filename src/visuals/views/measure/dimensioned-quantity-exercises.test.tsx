import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {DimensionedQuantityModelProblem} from '../../../types/dimensioned-quantity-problems.ts';
import {isDimensionedQuantityModel} from '../../../types/problem-guards/dimensioned-quantity.ts';
import {FormulaUnitAssignment, FormulaUnitMeaning, QuantityUnitChain} from './dimensioned-quantity-exercises.tsx';

const paint = {kind: 'paint-cost', recordedArea: {value: 4500, unit: 'dm²'}, recordedUnitsPerModelUnit: 100,
    areaSquareMetres: 45, coverageSquareMetresPerLitre: 10, paintLitres: 4.5, priceDollarsPerLitre: 12, costDollars: 54} as const;
const trip = {kind: 'trip-fare', recordedDistance: {value: 3500, unit: 'm'}, recordedUnitsPerModelUnit: 1000,
    distanceKilometres: 3.5, rateDollarsPerKilometre: 3, distanceChargeDollars: 10.5, fixedChargeDollars: 5, fareDollars: 15.5} as const;

const views = [QuantityUnitChain, FormulaUnitAssignment, FormulaUnitMeaning];
it.each([
    {data: paint, view: QuantityUnitChain, cue: 'Show how the units connect', result: '$54', calculation: '4.5 L'},
    {data: trip, view: QuantityUnitChain, cue: 'Show how the units connect', result: '$15.5', calculation: '$10.5'},
    {data: paint, view: FormulaUnitAssignment, cue: 'Choose units for the coverage', result: 'k in m²/L', calculation: 'm² ÷ (m²/L) = L'},
    {data: trip, view: FormulaUnitAssignment, cue: 'Choose units for the starting charge', result: 'r in $/km', calculation: '($/km) × km = $'},
    {data: paint, view: FormulaUnitMeaning, cue: 'Explain what k means', result: 'litres of paint needed', calculation: 'One litre covers 10 m²'},
    {data: trip, view: FormulaUnitMeaning, cue: 'Explain what b and r mean', result: 'before any distance charge', calculation: 'kilometres cancel'}
])('renders the question and its worked answer for $data.kind: $cue', ({data, view: View, cue, result, calculation}) => {
    const question = renderToStaticMarkup(<View data={data} answer={false}/>);
    const solution = renderToStaticMarkup(<View data={data} answer/>);
    expect(question).toContain(cue);
    expect(question).not.toContain(result);
    expect(solution).toContain(result);
    expect(solution).toContain(calculation);
    expect(solution).toContain(data.kind === 'paint-cost' ? '1 m² / 100 dm²' : '1 km / 1000 m');
});

it('uses exactly the supplied units and omits conversions when the measurements already fit', () => {
    const paintInMetres = {...paint, recordedArea: {value: 45, unit: 'm²'}, recordedUnitsPerModelUnit: 1} as const;
    const tripInKilometres = {...trip, recordedDistance: {value: 3.5, unit: 'km'}, recordedUnitsPerModelUnit: 1} as const;
    for (const View of views) {
        expect(renderToStaticMarkup(<View data={paintInMetres} answer/>)).not.toContain('dm²');
        expect(renderToStaticMarkup(<View data={tripInKilometres} answer/>)).not.toContain('1000 m');
    }
});

it.each([null, {}, {kind: 'unknown'},
    {...paint, recordedArea: undefined}, {...paint, recordedUnitsPerModelUnit: 1}, {...paint, paintLitres: 9},
    {...paint, costDollars: 51}, {...trip, recordedDistance: {}}, {...trip, distanceKilometres: 3},
    {...trip, distanceChargeDollars: 11}, {...trip, fareDollars: 16}, {...trip, rateDollarsPerKilometre: Infinity}
])('rejects malformed or contradictory measurements before rendering', invalid => {
    expect(isDimensionedQuantityModel(invalid)).toBe(false);
    for (const View of views) {
        expect(() => renderToStaticMarkup(<View data={invalid as DimensionedQuantityModelProblem} answer/>)).toThrow();
    }
});
