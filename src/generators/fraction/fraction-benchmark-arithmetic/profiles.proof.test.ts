import {Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {benchmarkFrames, type Operation, type BenchmarkModel} from './domain.ts';
import {benchmarkProfiles} from './profiles.ts';
import {FractionBenchmarkArithmeticGeneratorSchema as schema} from './spec.ts';
import {FractionBenchmarkArithmeticGenerator} from './generator.ts';

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const fraction = (n: number, d: number) => ({numerator: n / gcd(n, d), denominator: d / gcd(n, d)});
const key = (v: {numerator: number; denominator: number}) => v.numerator + '/' + v.denominator;
const denominators = [2, 3, 4, 5, 6, 8, 10, 12];
const operands = denominators.flatMap(d => Array.from({length: d - 1}, (_, i) => i + 1).filter(n => gcd(n, d) === 1)
    .map(n => ({...fraction(n, d), low: Math.floor(4 * n / d), high: Math.ceil(4 * n / d)})));

function expectedOutcomes(operation: Operation) {
    const units = new Map<string, number>();
    for (const a of operands) for (const b of operands) {
        if (a.low === a.high && b.low === b.high) continue;
        if (operation === 'subtraction' && (a.numerator * b.denominator < b.numerator * a.denominator || a.low < b.high)) continue;
        const sign = operation === 'addition' ? 1 : -1;
        const lower = a.low + sign * (sign === 1 ? b.low : b.high), upper = a.high + sign * (sign === 1 ? b.high : b.low);
        const exact = fraction(a.numerator * b.denominator + sign * b.numerator * a.denominator, a.denominator * b.denominator);
        const prefix = [key(a), key(b)].join(' ') + ' ';
        units.set(prefix + key(exact), 2);
        const outside = [...(lower > 0 ? [lower - 1] : []), ...(upper < 8 ? [upper + 1] : [])];
        for (const tick of outside) units.set(prefix + key(fraction(tick, 4)), 2 / outside.length);
    }
    return units;
}

afterEach(() => vi.restoreAllMocks());

describe('fraction benchmark native support, masses and written quantities', () => {
    it.each([['addition', 'nearest-quarter'], ['addition', 'bounds-only'], ['subtraction', 'nearest-quarter'],
        ['subtraction', 'bounds-only']] as const)('preserves every %s / %s outcome at its native probability', (operation, model) => {
        const expected = expectedOutcomes(operation), frameKey = (frame: typeof benchmarkFrames[Operation][number]) =>
            [key(frame.first.value), key(frame.second.value), key(frame.candidate.value)].join(' ');
        const total = [...expected.values()].reduce((a, b) => a + b);
        const draw = vi.spyOn(rng, 'random');
        const generator = new FractionBenchmarkArithmeticGenerator();
        const actual = new Set<string>();
        for (const profile of benchmarkProfiles.filter(p => p.value.operation === operation && p.value.approximationModel === model)) {
            const frames = profile.indices.map(i => benchmarkFrames[operation][i]!);
            const groupMass = frames.reduce((sum, frame) => sum + expected.get(frameKey(frame))!, 0);
            expect(profile.mass).toBeCloseTo(groupMass / total, 14);
            let offset = 0;
            for (const frame of frames) {
                const expectedKey = frameKey(frame), mass = expected.get(expectedKey)!;
                draw.mockReturnValue((offset + mass / 2) / groupMass);
                offset += mass;
                const {data} = generator.generate({numberProfile: profile.value});
                expect([key(data.first.value), key(data.second.value), key(data.candidate.value)].join(' ')).toBe(expectedKey);
                expect(actual.has(expectedKey)).toBe(false);
                actual.add(expectedKey);
                const operands = [data.first.value, data.second.value];
                const values = [...operands, fraction(1, 2),
                    ...[data.first.lowerTick, data.first.upperTick, data.second.lowerTick, data.second.upperTick].map(t => fraction(t, 4)),
                    data.resultBounds.lower, data.resultBounds.upper,
                    ...(data.approximation ? [fraction(data.approximation.firstTick, 4), fraction(data.approximation.secondTick, 4),
                        data.approximation.estimatedResult] : [data.candidate.value])];
                const numeric = new Set<string>([Scope.UnitFractions]);
                if (values.some(v => v.denominator > 1 && v.numerator > 1 && v.numerator < v.denominator)) numeric.add(Scope.NonUnitFractions);
                if (values.some(v => v.denominator === 1)) numeric.add(Scope.IntegerNumbers);
                if (values.some(v => v.denominator > 1 && v.numerator >= v.denominator)) numeric.add(Scope.ImproperFractions);
                for (const [d, label] of [[2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions],
                    [6, Scope.SixthFractions], [8, Scope.EighthFractions], [10, Scope.TenthFractions]] as const)
                    if (values.some(v => v.denominator === d)) numeric.add(label);
                if (operands[0]!.numerator === operands[1]!.numerator) numeric.add(Scope.CommonNumerator);
                if (operands[0]!.denominator !== operands[1]!.denominator) numeric.add(Scope.UnlikeDenominators);
                expect(new Set(profile.labels.filter(l => l !== Area.NumericApproximation && l !== Area.Addition && l !== Area.Subtraction))).toEqual(numeric);
                expect(profile.commonDenominator).toBe(operands[0]!.denominator === operands[1]!.denominator);
                expect(profile.related).toBe(profile.commonDenominator || operands[0]!.numerator === operands[1]!.numerator);
            }
        }
        expect(actual).toEqual(new Set(expected.keys()));
        expect(actual.size).toBe(operation === 'addition' ? 1510 : 525);
    });

    it('claims sixths for the proposed 5/6 in a judgment but not for a hidden exact sum in the interval task', () => {
        const index = benchmarkFrames.addition.findIndex(frame => key(frame.first.value) === '1/2' && key(frame.second.value) === '1/3'
            && key(frame.candidate.value) === '5/6');
        const profile = (model: BenchmarkModel) => benchmarkProfiles.find(p => p.value.operation === 'addition'
            && p.value.approximationModel === model && p.indices.includes(index))!;
        expect(profile('bounds-only').labels).toContain(Scope.SixthFractions);
        expect(profile('nearest-quarter').labels).not.toContain(Scope.SixthFractions);
        for (const model of ['bounds-only', 'nearest-quarter'] as const) {
            const groups = normalizeSchemaChoices(schema, [Scope.CommonDenominator, ...(model === 'nearest-quarter' ? [Area.NumericApproximation] : [])], 'generator');
            expect(groups[0]!.alternatives.length).toBeGreaterThan(0);
            for (const alternative of groups[0]!.alternatives) expect(alternative.labels).not.toContain(Scope.UnlikeDenominators);
        }
    });
});
