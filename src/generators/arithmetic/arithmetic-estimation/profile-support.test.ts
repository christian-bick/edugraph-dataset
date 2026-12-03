import {expect, it} from 'vitest';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalEstimationProfile} from './canonical-domain.ts';
import {estimationSupportedWidths, hasEstimationRangeSupport} from './profile-support.ts';

it('matches the canonical domain for every range, operation, zero choice and operand width', () => {
    const operations = ['addition', 'subtraction', 'multiplication', 'division'] as const;
    for (const {range} of canonicalRangeProfiles.filter(({range}) => range.max <= 1000)) {
        let hasWitness = false;
        for (const operation of operations) {
            for (const zero of [false, true]) {
                const widths = [1, 2, 3].filter(width => hasCanonicalEstimationProfile(operation, zero, range, width));
                const context = `${operation}, ${zero ? 'with' : 'without'} zero, ${range.min}–${range.max}`;
                expect(estimationSupportedWidths(operation, zero, range) ?? [], context).toEqual(widths);
                expect(hasCanonicalEstimationProfile(operation, zero, range), context).toBe(widths.length > 0);
                hasWitness ||= widths.length > 0;
            }
        }
        expect(hasEstimationRangeSupport(range)).toBe(hasWitness);
    }
}, 60_000);
