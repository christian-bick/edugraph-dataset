import {Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {ArithmeticWordProblemWithin100View} from '../../../visuals/views/operations/arithmetic-word-problem-within-100-view.tsx';
import {spec as viewSpec} from '../../../visuals/views/operations/operations-word-problem-reasoning/spec.ts';
import type {TwoStepOperationLabels} from '../helpers.ts';
import {canonicalProposalInterval, roundingCores, roundingDomain, roundingRangeProfiles, roundingWidths} from './domain.ts';
import {ArithmeticWordProblemsRoundingGenerator} from './generator.ts';
import {spec} from './spec.ts';

// Public typed configurations also admit these six ordered pairs. Matching's
// existing unordered-label resolver continues to expose only its ten choices.
const directPairs = [
    ['addition', 'multiplication'], ['subtraction', 'addition'], ['subtraction', 'multiplication'],
    ['addition', 'division'], ['subtraction', 'division'], ['division', 'multiplication']
] as const;
// These disjoint bands partition the original independent first draw2..50.
const directFirstOperandBands = [
    {minimum: 2, maximum: 10}, {minimum: 11, maximum: 20}, {minimum: 21, maximum: 30},
    {minimum: 31, maximum: 40}, {minimum: 41, maximum: 50}
] as const;
const directProposalCases = directPairs.flatMap(operations => directFirstOperandBands.map(band => ({operations, ...band})));
const operationLabels = {addition: Area.Addition, subtraction: Area.Subtraction,
    multiplication: Area.Multiplication, division: Area.Division};
afterEach(() => vi.restoreAllMocks());

describe('rounding-story direct-only operation support', () => {
    it('assigns every original first-draw value to exactly one proposal-proof band', () => {
        const firstDraws = directFirstOperandBands.flatMap(({minimum, maximum}) =>
            Array.from({length: maximum - minimum + 1}, (_, index) => minimum + index));
        expect(firstDraws).toEqual(Array.from({length: 49}, (_, index) => index + 2));
        expect(directProposalCases).toHaveLength(30);
    });

    it.each(directProposalCases)('partitions every direct proposal interval for $operations, first operand $minimum through $maximum, with exact masses and positive witnesses', ({operations, minimum, maximum}) => {
        const rows = roundingCores(operations);
        const selected = rows.flatMap((row, index) => row.a >= minimum && row.a <= maximum ? [{row, index}] : []);
        const covered = new Float64Array(selected.length);
        for (const {range} of roundingRangeProfiles) {
            const domain = roundingDomain(operations, range);
            for (const [position, {index, row}] of selected.entries()) {
                const interval = canonicalProposalInterval(row, range);
                let count = 0;
                if (interval) {
                    count = interval.upper - interval.lower + 1 - Number(row.answer >= interval.lower && row.answer <= interval.upper);
                    covered[position]! += count;
                    const first = interval.lower === row.answer ? interval.lower + 1 : interval.lower;
                    const last = interval.upper === row.answer ? interval.upper - 1 : interval.upper;
                    for (const P of [first, last]) {
                        const quantities = [row.a, row.b, row.c, row.intermediate, row.answer, row.roundedAnswer,
                            P, Math.round(P / row.roundingPlace) * row.roundingPlace];
                        if (quantities.some(n => n <= 0) || P === row.answer || !hasCanonicalRangeWitness(quantities, range))
                            throw new Error('False direct canonical or nonzero claim');
                    }
                }
                // This remains the increment at the original full-domain index,
                // including when this proof band starts after an earlier row.
                const before = index === 0 ? 0 : domain.cumulative[index - 1]!;
                if (Math.abs(domain.cumulative[index]! - before - count / row.proposalCount) > 3e-11)
                    throw new Error('Incorrect direct conditional mass');
            }
        }
        for (const [position, {row}] of selected.entries()) expect(covered[position]).toBe(row.proposalCount);
    });

    it('generates and replays every direct-only feasible cell at both true RNG boundaries and renders both modes', () => {
        const generator = new ArithmeticWordProblemsRoundingGenerator();
        let cells = 0;
        for (const operations of directPairs) for (const {range} of roundingRangeProfiles) {
            if (!roundingDomain(operations, range).weight) continue;
            const smallestOperandDigits = ([1, 2] as const).find(digits => roundingDomain(operations, range, digits).weight > 0)!;
            const operandWidths = roundingWidths(roundingDomain(operations, range, smallestOperandDigits), operations).keys().next().value!;
            const config = {operations: operations.map(op => operationLabels[op]) as unknown as TwoStepOperationLabels,
                range, smallestOperandDigits, operandWidths};
            const draw = vi.spyOn(rng, 'random');
            for (const boundary of [0, (2 ** 32 - 1) / 2 ** 32]) {
                draw.mockReset().mockReturnValue(boundary);
                const stub = generator.generate(config)!;
                const data = stub.data;
                expect(hasCanonicalRangeWitness([...data.operands, data.intermediate, data.answer, data.roundedAnswer,
                    data.proposal.proposedAnswer, data.proposal.roundedProposedAnswer], range)).toBe(true);
                expect(draw).toHaveBeenCalledTimes(2);
                for (const isSolutionView of [false, true]) {
                    const markup = renderToStaticMarkup(<ArithmeticWordProblemWithin100View
                        config={{expectedKind: 'rounding', invertProcedure: false, useLengthContext: false}}
                        payload={{viewId: viewSpec.viewId, targetLabels: [...spec.generalLabels, ...viewSpec.generalLabels],
                            problem: {type: 'arithmetic', ...stub, labels: []}, seed: 0, isSolutionView}} />);
                    expect(markup).not.toMatch(/NaN|undefined/);
                    expect(markup).toContain('Use the rounding check');
                }
            }
            draw.mockRestore();
            rng.setSeed(196);
            const first = generator.generate(config), state = rng.getRandomState();
            rng.setSeed(196);
            expect(generator.generate(config)).toEqual(first);
            expect(rng.getRandomState()).toBe(state);
            cells++;
        }
        expect(cells).toBe(122);
    });

    it('keeps the reported direct addition-then-multiplication frame', () => {
        const row = roundingCores(['addition', 'multiplication']).find(r => r.a === 2 && r.b === 2 && r.c === 2);
        expect(row).toMatchObject({intermediate: 4, answer: 8, roundedAnswer: 10});
    });
});
