import {expect, it} from 'vitest';
import {isMeasuredQuantitySetProblem, measuredQuantityUnits} from './measured-quantity-set.ts';

const valid = {kind: 'measured-quantity-set', unit: 'metre', values: [38, 38, 24, 95]};

it.each(measuredQuantityUnits)('accepts equal first readings or four distinct readings in %s', unit => {
    expect(isMeasuredQuantitySetProblem({...valid, unit})).toBe(true);
    expect(isMeasuredQuantitySetProblem({...valid, unit, values: [38, 45, 24, 95]})).toBe(true);
});

it.each([
    null, [], {}, {...valid, kind: 'different'}, {...valid, unit: 'cent'}, {...valid, unit: 'm'},
    {...valid, values: [38, 24, 95]}, {...valid, values: [38, 38, 24, 95, 98]}, {...valid, values: [38, , 24, 95]},
    {...valid, values: [0, 38, 24, 95]}, {...valid, values: [38, 38, -1, 95]}, {...valid, values: [38, 38, 2.4, 95]},
    {...valid, values: [38, 38, 24, 24]}, {...valid, values: [38, 38, 38, 95]}, {...valid, values: [38, 24, 95, 24]}
])('rejects invalid same-unit measurement list %#', value => {
    expect(isMeasuredQuantitySetProblem(value)).toBe(false);
});
