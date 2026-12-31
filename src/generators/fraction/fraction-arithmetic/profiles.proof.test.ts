import {expect, it} from 'vitest';
import {fractionArithmeticProfiles} from './spec.ts';

it('normalizes each supported task, operation and range independently', () => {
    const groups = Map.groupBy(fractionArithmeticProfiles, ({value}) =>
        [value.task, value.candidates[0].data.operation, value.range.max].join('/'));

    expect(groups.size).toBe(64);
    expect(fractionArithmeticProfiles).toHaveLength(1500);
    expect(fractionArithmeticProfiles.reduce((n, {value}) => n + value.candidates.length, 0)).toBe(10581);
    for (const [key, profiles] of groups) {
        expect(profiles.reduce((sum, profile) => sum + profile.mass, 0), key).toBeCloseTo(1, 12);
    }
});
