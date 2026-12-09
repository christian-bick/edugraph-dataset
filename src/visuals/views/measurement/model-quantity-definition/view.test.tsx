import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {OperationalQuantityContextProblem} from '../../../../types/problems.ts';
import {ModelQuantityDefinitionCore} from './view.tsx';

const study = {service: 'weekday-eastbound', station: 'Maple Road', windowStartMinute: 450, windowEndMinute: 465} as const;
const boarding: OperationalQuantityContextProblem = {...study, kind: 'boarding-count', observation: 'doors-open-to-close',
    frontDoorEntries: 8, rearDoorEntries: 9, exits: 3, passengerEntries: 17};
const occupancy: OperationalQuantityContextProblem = {...study, kind: 'seat-occupancy', observation: 'doors-close',
    usableSeats: 40, occupiedSeats: 24, standingPassengers: 5, occupancy: {numerator: 3, denominator: 5}};
const density: OperationalQuantityContextProblem = {...study, kind: 'standing-density', observation: 'doors-close',
    zoneWidthMetres: 2, zoneLengthMetres: 5, standingInZone: 30, seatedOutsideZone: 8, areaSquareMetres: 10, passengersPerSquareMetre: 3};

function render(data: OperationalQuantityContextProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<ModelQuantityDefinitionCore payload={{viewId: 'model-quantity-definition',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'measurement', data, labels: []}}}/>);
}

describe('defining a model quantity from a pilot record', () => {
    it.each([boarding, occupancy, density])('retains the study population, window and raw observations for $kind', data => {
        const question = render(data, false);
        const solution = render(data, true);
        for (const mode of [question, solution]) {
            expect(mode).toContain('eastbound departures from Maple Road on weekdays');
            expect(mode).toContain('7:30 am');
            expect(mode).toContain('7:45 am');
            expect(mode).toContain('Pilot record');
        }
        expect(question).toContain('another observer could reproduce');
        expect(question).toContain('include or leave out');
        expect(question).not.toContain('One possible definition');
        expect(solution).toContain('One possible definition');
    });
    it('distinguishes entry events at the two doors from exits', () => {
        expect(render(boarding, false)).not.toContain('17 passenger entries');
        const solution = render(boarding, true);
        expect(solution).toContain('every inward passenger crossing once at either door, from opening to closing');
        expect(solution).toContain('Exits measure people leaving');
        expect(solution).toContain('17 passenger entries');
    });
    it('explains both ratio roles and what one unit means', () => {
        const question = render(occupancy, false);
        expect(question).toContain('numerator, the denominator and a ratio of one');
        expect(question).not.toContain('3/5');
        const solution = render(occupancy, true);
        expect(solution).toContain('standing');
        expect(solution).toContain('The numerator counts seats in use');
        expect(solution).toContain('denominator accounts for how many could be used');
        expect(solution).toContain('3/5 of the usable seats are occupied');
        expect(solution).toContain('A ratio of 1 means every usable seat is occupied');
    });
    it('derives density units from the measured dimensions and counts within the same zone', () => {
        const question = render(density, false);
        expect(question).toContain('Derive the units');
        expect(question).not.toContain('passengers/m²');
        const solution = render(density, true);
        expect(solution).toContain('5 m × 2 m = 10 m²');
        expect(solution).toContain('passengers ÷ (m × m)');
        expect(solution).toContain('3 passengers/m²');
        expect(solution).toContain('seated outside the zone');
    });
    it('rejects invalid time windows, zero divisors and inconsistent pilot records', () => {
        expect(() => render({...boarding, windowEndMinute: 450}, false)).toThrow('consistent pilot record');
        expect(() => render({...boarding, passengerEntries: 8}, true)).toThrow('consistent pilot record');
        expect(() => render({...occupancy, usableSeats: 0}, true)).toThrow('consistent pilot record');
        expect(() => render({...density, zoneWidthMetres: 0}, true)).toThrow('consistent pilot record');
        expect(() => render({...density, areaSquareMetres: 12}, true)).toThrow('consistent pilot record');
    });
});
