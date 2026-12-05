import {Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {FractionComparisonGenerator} from './generator.ts';
import {comparisonProfiles} from './profiles.ts';

type Frame = {a: number; b: number; c: number; d: number};
const key = ({a, b, c, d}: Frame) => `${a}/${b}:${c}/${d}`;
const denominators = [2, 3, 4, 6, 8];
const commonDenominators = [3, 4, 6, 8];
const belongs = (a: number, b: number, upper: number) => (Math.max(a, b) <= 5 ? 5 : 10) === upper;
const cases = (['common-denominator', 'common-numerator', 'benchmark'] as const).flatMap(family =>
    (family === 'benchmark' ? ['greater', 'equal', 'less'] as const : ['greater', 'less'] as const).flatMap(relation =>
        (relation === 'equal' ? [10] as const : [5, 10] as const).map(upper => ({family, relation, upper}))));
afterEach(() => vi.restoreAllMocks());

describe('fraction-comparison independently assessed part-count ranges', () => {
    it.each(cases)('samples the exact $family/$relation distribution in upper$upper', ({family, relation, upper}) => {
        const generator = new FractionComparisonGenerator();
        const draw = vi.spyOn(rng, 'random');
        const benchmarkOutcomes = relation === 'equal' ? 3 : upper === 5 ? 2 : 29;
        const allowed = commonDenominators.filter(d => belongs(d, d, upper));
        const pairs = denominators.flatMap(b => denominators.filter(d => b !== d && belongs(b, d, upper)).map(d => ({b, d})));
        const actual = new Map<string, {frame: Frame; mass: number}>();
        const profiles = comparisonProfiles.filter(profile => profile.family === family && profile.relation === relation && profile.value.range.max === upper);
        for (const profile of profiles) for (let i = 0; i < profile.value.candidateIndices.length; i++) {
            draw.mockReturnValue((i + 0.5) / profile.value.candidateIndices.length);
            const data = generator.generate({numberProfile: profile.value}).data;
            const frame = {a: data.first.numerator, b: data.first.denominator, c: data.second.numerator, d: data.second.denominator};
            const id = key(frame);
            expect(actual.has(id)).toBe(false);
            actual.set(id, {frame, mass: profile.mass / profile.value.candidateIndices.length});
            // Independent annotation oracle, using the required written operands and the benchmark when present.
            const numbers = [data.first, data.second, ...('benchmark' in data ? [data.benchmark] : [])];
            for (const [d, label] of [[2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions],
                [6, Scope.SixthFractions], [8, Scope.EighthFractions]] as const) {
                expect(profile.labels.includes(label)).toBe(numbers.some(number => number.denominator === d));
            }
            expect(profile.labels.includes(Scope.UnitFractions)).toBe(numbers.some(number => number.numerator === 1));
            expect(profile.labels.includes(Scope.NonUnitFractions)).toBe(numbers.some(number => number.numerator > 1));
            expect(profile.labels.includes(Scope.UnlikeDenominators)).toBe(frame.b !== frame.d);
            expect(profile.labels.includes(Scope.CommonNumerator)).toBe(frame.a === frame.c);
            expect(denominators).toContain(frame.b);
            expect(denominators).toContain(frame.d);
            expect(frame.a > 0 && frame.a < frame.b && Number.isInteger(frame.a)).toBe(true);
            expect(frame.c > 0 && frame.c < frame.d && Number.isInteger(frame.c)).toBe(true);
            const quantities = [frame.a / frame.b, frame.c / frame.d, frame.a, frame.b, frame.c, frame.d, data.sharedWhole,
                ...('benchmark' in data ? [data.benchmark.numerator / data.benchmark.denominator, data.benchmark.numerator, data.benchmark.denominator] : [])];
            expect(Math.max(...quantities)).toBeLessThanOrEqual(upper);
            expect(Math.max(...quantities)).toBeGreaterThan(upper === 5 ? -1 : 5);
            expect(Math.min(...quantities)).toBeGreaterThan(0);
            expect(Math.min(...quantities)).toBeLessThan(5);
            expect(data.relation).toBe(relation);
            const difference = data.first.numerator * data.second.denominator - data.second.numerator * data.first.denominator;
            if (relation === 'greater') expect(difference).toBeGreaterThan(0);
            else if (relation === 'less') expect(difference).toBeLessThan(0);
            else expect(difference).toBe(0);
        }
        for (const {frame: {a, b, c, d}, mass} of actual.values()) {
            if (family === 'common-denominator') {
                expect(b).toBe(d);
                // Draw a denominator uniformly, then two distinct proper numerators in either order.
                expect(mass).toBeCloseTo(2 / (allowed.length * (b - 1) * (b - 2)), 14);
            } else if (family === 'common-numerator') {
                expect(a).toBe(c);
                expect(mass).toBeCloseTo(2 / (pairs.length * (Math.min(b, d) - 1)), 14);
            } else {
                expect(a).not.toBe(c);
                expect(b).not.toBe(d);
                const side = relation === 'greater' ? 1 : relation === 'less' ? -1 : 0;
                expect(Math.sign(2 * a - b)).toBe(side);
                expect(Math.sign(2 * c - d)).toBe(side === 0 ? 0 : -side);
                if (relation === 'equal') expect(b > 2 && b < d).toBe(true);
                expect(mass).toBeCloseTo(1 / benchmarkOutcomes, 14);
            }
        }
        expect([...actual.values()].reduce((sum, item) => sum + item.mass, 0)).toBeCloseTo(1, 13);
        expect(actual.size).toBe(family === 'common-denominator' ? upper === 5 ? 4 : 31
            : family === 'common-numerator' ? upper === 5 ? 4 : 17 : benchmarkOutcomes);
    });

    it.each([undefined, {min: 0, max: 5}, createCanonicalNumericRange(20), createCanonicalNumericRange(10, 5),
        {...createCanonicalNumericRange(5), min: -0}, {...createCanonicalNumericRange(5), maximumAbove: 0}])(
        'rejects malformed/unsupported canonical range %j before mathematical entropy', range => {
            const draw = vi.spyOn(rng, 'random');
            expect(() => new FractionComparisonGenerator().generate({numberProfile: {...comparisonProfiles[0]!.value, range}} as never)).toThrow();
            expect(draw).not.toHaveBeenCalled();
        }
    );
    it('rejects the unsupported benchmark-equality upper5 cell before mathematical entropy', () => {
        const draw = vi.spyOn(rng, 'random');
        const equality = comparisonProfiles.find(profile => profile.family === 'benchmark' && profile.relation === 'equal')!;
        expect(() => new FractionComparisonGenerator().generate({numberProfile: {...equality.value, range: createCanonicalNumericRange(5)}})).toThrow();
        expect(draw).not.toHaveBeenCalled();
    });
});
