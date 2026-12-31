import {Area} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import type {TwoStepOperationLabels} from '../helpers.ts';
import {checkStoryWidths} from '../story-width-test-helpers.ts';
import {widthProfiles} from './spec.ts';
import {canonicalProposalInterval, roundingCores, roundingDomain, roundingOperationProfiles,
    roundingRangeProfiles, roundingWidths, selectRoundingCore, type RoundingCore} from './domain.ts';
import {ArithmeticWordProblemsRoundingGenerator} from './generator.ts';

afterEach(() => vi.restoreAllMocks());
const values = (r: RoundingCore) => [r.a, r.b, r.c, r.intermediate, r.answer, r.roundedAnswer];

describe('rounding-story finite cores and monotone proposal intervals', () => {
    it('retains exact aggregate base and special-floor20 core cardinalities', () => {
        let all = 0, extra = 0, base = 0;
        for (const profile of roundingOperationProfiles) {
            const rows = roundingCores(profile.operations);
            all += rows.length;
            for (const row of rows) {
                if (row.sourceMinimum === 1) base++;
                if (row.sourceMinimum === 20) extra++;
            }
        }
        expect(all).toBe(735348);
        expect(extra).toBe(1984);
        expect(base).toBe(733364);
    });

    it.each(roundingOperationProfiles)('partitions every full proposal interval exactly for $operations, with valid monotone endpoints and original conditional CDF weights', profile => {
        let errors = 0;
        const cores = roundingCores(profile.operations), covered = new Float64Array(cores.length);
        for (const {range} of roundingRangeProfiles) {
            const domain = roundingDomain(profile.operations, range);
            let before = 0;
            for (let i = 0; i < cores.length; i++) {
                const row = cores[i]!, interval = canonicalProposalInterval(row, range);
                let count = 0;
                if (interval) {
                    count = interval.upper - interval.lower + 1 - Number(row.answer >= interval.lower && row.answer <= interval.upper);
                    covered[i]! += count;
                    const first = interval.lower === row.answer ? interval.lower + 1 : interval.lower;
                    const last = interval.upper === row.answer ? interval.upper - 1 : interval.upper;
                    for (const P of [first, last]) {
                        const Q = Math.round(P / row.roundingPlace) * row.roundingPlace;
                        if (row.minimum <= 0 || P <= 0 || Q <= 0 || P < row.proposalLower || P > 1000000 || P === row.answer
                            || !hasCanonicalRangeWitness([...values(row), P, Q], range)) errors++;
                    }
                }
                const increment = domain.cumulative[i]! - before;
                if (Math.abs(increment - count / row.proposalCount) > 3e-11) errors++;
                before = domain.cumulative[i]!;
            }
        }
        for (let i = 0; i < cores.length; i++) if (covered[i] !== cores[i]!.proposalCount) errors++;
        expect(errors).toBe(0);
    });

    it.each(roundingOperationProfiles)('partitions original core/proposal mass by primitive widths for $operations', ({operations}) => {
        for (const {range} of roundingRangeProfiles) {
            const original = roundingDomain(operations, range);
            const one = roundingDomain(operations, range, 1), two = roundingDomain(operations, range, 2);
            expect(one.weight + two.weight).toBeCloseTo(original.weight, 5);
            for (const part of [one, two]) {
                const widths = roundingWidths(part, operations);
                expect([...widths.values()].reduce((sum, item) => sum + item.weight, 0)).toBeCloseTo(part.weight, 5);
                for (const [key, domain] of widths) {
                    expect(widthProfiles).toContain(key);
                    for (const row of domain.rows) checkStoryWidths(key, operations, row.a, row.b, row.c, row.intermediate);
                }
            }
            for (let index = 0; index < original.rows.length; index++) {
                const row = original.rows[index]!, digits = String(Math.min(row.a, row.b, row.c)).length;
                const increment = (domain: typeof original) => domain.cumulative[index]! - (domain.cumulative[index - 1] ?? 0);
                if (Math.abs(increment(one) + increment(two) - increment(original)) > 1e-8
                    || (digits === 1 ? increment(two) : increment(one)) !== 0)
                    throw new Error('Width partition lost or reassigned conditional proposal mass');
            }
        }
    });

    it('constructs every feasible configuration at true zero/max Mulberry32 boundaries without rejecting or making false zero claims', () => {
        const draw = vi.spyOn(rng, 'random'), generator = new ArithmeticWordProblemsRoundingGenerator();
        let profiles = 0;
        for (const profile of roundingOperationProfiles) for (const {range} of roundingRangeProfiles) {
            if (!roundingDomain(profile.operations, range).weight) continue;
            profiles++;
            const operations = [profile.operations[0], profile.operations[1]].map(op => ({addition: Area.Addition, subtraction: Area.Subtraction, multiplication: Area.Multiplication, division: Area.Division})[op]) as unknown as TwoStepOperationLabels;
            for (const value of [0, (2 ** 32 - 1) / 2 ** 32]) {
                draw.mockReset().mockReturnValue(value);
                const smallestOperandDigits = ([1, 2] as const).find(digits => roundingDomain(profile.operations, range, digits).weight > 0)!;
                const operandWidths = roundingWidths(roundingDomain(profile.operations, range, smallestOperandDigits),
                    profile.operations).keys().next().value!;
                const data = generator.generate({operations, range, smallestOperandDigits, operandWidths})!.data;
                expect(hasCanonicalRangeWitness([...data.operands, data.intermediate, data.answer, data.roundedAnswer,
                    data.proposal.proposedAnswer, data.proposal.roundedProposedAnswer], range)).toBe(true);
                expect(data.operands.every(n => n > 0) && data.intermediate > 0 && data.answer > 0
                    && data.roundedAnswer > 0 && data.proposal.proposedAnswer > 0 && data.proposal.roundedProposedAnswer > 0).toBe(true);
                expect(draw).toHaveBeenCalledTimes(2);
            }
        }
        expect(profiles).toBe(232);
    });

    it('keeps the numerical-zero rounding boundary outside the positive story corpus', () => {
        const row = roundingCores(['addition', 'addition']).find(r => r.a === 2 && r.b === 2 && r.c === 2)!;
        const range = roundingRangeProfiles.find(p => p.range.max === 10 && p.range.min === 0)!.range;
        expect(canonicalProposalInterval(row, range)).toEqual({lower: 5, upper: 10});
        for (let P = 1; P <= 4; P++) expect(Math.round(P / 10) * 10).toBe(0);
        expect(row.proposalLower).toBe(5);
        expect(() => selectRoundingCore(roundingDomain(['division', 'division'], range), 0)).toThrow();
    });
});
