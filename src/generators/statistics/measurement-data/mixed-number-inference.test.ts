import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {measurementDataProfiles} from './profiles.ts';
import {measurementLinePlotNativeDomain, measurementLinePlotProfiles} from '../measurement-line-plot-problems/profiles.ts';
import {measurementDataNumberLabels, measurementExtremaNumberLabels, measurementLinePlotNumberLabels,
    measurementQuantity} from '../measurement-number-claims.ts';
import {spec as extremaSpec} from '../measurement-extrema/spec.ts';

const kindNames = (labels: readonly string[]) => labels.filter(label => !Object.values(Area).includes(label as Area));

describe('measurement number-kind closure and native probability partitions', () => {
    it('matches measurement glyph notation without classifying hidden improper representations', () => {
        expect(measurementQuantity(2, 4)).toEqual({form: 'fraction', numerator: 1, denominator: 2});
        expect(measurementQuantity(6, 4)).toEqual({form: 'mixed', whole: 1, numerator: 1, denominator: 2});
        expect(measurementQuantity(8, 4)).toEqual({form: 'integer', value: 2});
        for (const [n, d] of [[-1, 4], [1.5, 4], [1, 0]]) expect(() => measurementQuantity(n!, d!)).toThrow();
    });
    it('keeps the exact whole/nonwhole quarter probability and every old coarse assignment', () => {
        const nativeTailCount = 25 ** 4;
        let wholePaths = 0;
        for (let mask = 1; mask < 16; mask++) {
            let paths = 1;
            for (let index = 0; index < 4; index++) paths *= mask & (1 << index) ? 7 : 18;
            wholePaths += paths;
        }
        expect(wholePaths + 18 ** 4).toBe(nativeTailCount);
        for (const kind of ['quarter', 'fraction']) {
            const entries = measurementDataProfiles.filter(entry => entry.profile.kind === kind && entry.profile.subdivisions === 4);
            expect(entries).toHaveLength(2);
            expect(entries.reduce((sum, entry) => sum + entry.mass, 0)).toBeCloseTo(1, 14);
            expect(entries.find(entry => entry.profile.hasWholeMeasurements)!.mass).toBeCloseTo(wholePaths / nativeTailCount, 14);
            expect(entries.find(entry => !entry.profile.hasWholeMeasurements)!.mass).toBeCloseTo(18 ** 4 / nativeTailCount, 14);
        }
    });
    it('proves the complete invariant extrema claims over all native unshuffled choices', () => {
        for (const start of [8, 16]) for (let interior = 5; interior <= 14; interior++) {
            const values = [1, 2, 4, 4, interior, 16].map(offset => (start + offset) / 8);
            for (const operation of ['addition', 'subtraction'] as const) {
                const shortest = Math.min(...values), longest = Math.max(...values);
                const data = {unit: 'in' as const, subdivisions: 8 as const,
                    observations: values.map((value, index) => ({object: ['pencil', 'crayon', 'ribbon', 'key', 'brush', 'block'][index]!, value})),
                    extremaRelation: {operation, shortest, longest, answer: operation === 'addition' ? shortest + longest : longest - shortest}};
                expect(measurementExtremaNumberLabels(data as never)).toEqual(finalizeAnnotationLabels(
                    extremaSpec.generalLabels.filter(label => label !== Area.StatisticalVariable && label !== Scope.SingleFrameOfReference)));
            }
        }
    });
    it.each([2, 4, 8] as const)('retains the complete ordered arithmetic domain and native mass at denominator %d', denominator => {
        for (const operation of ['addition', 'subtraction', 'multiplication', 'division'] as const) {
            const native = measurementLinePlotNativeDomain(denominator, operation);
            const entries = measurementLinePlotProfiles.filter(entry => entry.profile.denominator === denominator && entry.profile.operation === operation);
            const partition = entries.flatMap(entry => entry.candidates);
            expect(partition.length).toBe(native.length);
            expect(partition.map(candidate => JSON.stringify(candidate)).sort()).toEqual(native.map(candidate => JSON.stringify(candidate)).sort());
            expect(entries.reduce((sum, entry) => sum + entry.mass, 0)).toBeCloseTo(1, 12);
            expect(native.reduce((sum, candidate) => sum + candidate.mass, 0)).toBeCloseTo(1, 12);
            for (const entry of entries) for (const candidate of entry.candidates) {
                expect(measurementLinePlotNumberLabels(candidate.data)).toEqual(finalizeAnnotationLabels(kindNames(entry.labels)));
            }
            // Independent path-count formulas from the old sequential random choices.
            if (operation === 'addition') expect(native.length).toBe(Array.from({length: 2 * denominator - 1}, (_, i) => (2 * denominator - 1 - i) ** 2).reduce((a, b) => a + b, 0));
            if (operation === 'subtraction') expect(native.length).toBe(denominator * (denominator - 1));
            if (operation === 'multiplication') expect(native.length).toBe(denominator * 2 * denominator * (2 * denominator - 1));
        }
    });
    it('classifies a required proper result and assessed step independently of mixed observations', () => {
        const labels = measurementLinePlotNumberLabels({kind: 'beaker-liquid-line-plot', unit: 'cup', denominator: 4,
            observationNumerators: [4, 5, 6, 6, 8], relation: {operation: 'subtraction', minuendNumerator: 8,
                subtrahendNumerator: 5, resultNumerator: 3}});
        expect(labels).toEqual([Scope.HalfFractions, Scope.IntegerNumbers, Scope.MixedNumbers,
            Scope.NonUnitFractions, Scope.QuarterFractions, Scope.UnitFractions].sort());
        expect(labels).not.toContain(Scope.ImproperFractions);
        expect(measurementDataNumberLabels({unit: 'cm', subdivisions: 1,
            observations: [{object: 'pencil', value: 3}]})).toEqual([Scope.IntegerNumbers]);
        expect(() => measurementLinePlotNativeDomain(4, 'unknown' as never)).toThrow();
    });
});
