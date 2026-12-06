import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {buildRationalOppositeRelationProblem} from '../../../../generators/number/rational-opposite-relations/generator.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {OppositeQuantityStoryCore} from './view.tsx';
import {RationalInverseDemonstrationCore} from '../rational-inverse-demonstration/view.tsx';

const data = buildRationalOppositeRelationProblem({
    step: {numerator: 1, denominator: 4},
    radiusTicks: 4,
    originalTick: 3,
    oppositeMagnitudeTick: 3,
    unequalMagnitudeTicks: [1, 2]
});

const payload = <T extends 'opposite-quantity-story' | 'rational-inverse-demonstration'>(
    viewId: T, isSolutionView: boolean
): ViewRenderPayload<T> => ({
    viewId,
    problem: {type: 'arithmetic', data, labels: []},
    seed: 1,
    targetLabels: [],
    isSolutionView
});

describe('opposite quantities and inverse demonstration', () => {
    it('leaves the context open and gives matching units and opposing effects in solution', () => {
        const question = renderToStaticMarkup(<OppositeQuantityStoryCore payload={payload('opposite-quantity-story', false)} />);
        const solution = renderToStaticMarkup(<OppositeQuantityStoryCore payload={payload('opposite-quantity-story', true)} />);
        expect(question).toContain('(+3/4) + (-3/4) = 0');
        expect(question).toContain('explain what the positive number, negative number, and zero represent');
        expect(question).not.toContain('east');
        expect(solution).toContain('3/4 meters east, then 3/4 meters west');
        expect(solution).toContain('ends where they started');
        expect(solution).toContain('change in position is 0 meters');
    });

    it('shows signed ticks in both modes and shows the opposing moves only in solution', () => {
        const question = renderToStaticMarkup(
            <RationalInverseDemonstrationCore payload={payload('rational-inverse-demonstration', false)} />
        );
        const solution = renderToStaticMarkup(
            <RationalInverseDemonstrationCore payload={payload('rational-inverse-demonstration', true)} />
        );
        expect(question).toContain('data-role="inverse-number-line"');
        expect(question).toContain('(+3/4) + (-3/4) = 0');
        expect(question).not.toContain('data-role="inverse-motion"');
        expect(solution.match(/data-role="inverse-motion"/g)).toHaveLength(2);
        expect(solution).toContain('Move 3/4 units to the right, then move the same distance to the left');
        expect(solution).toContain('For any rational number');
        expect(solution).toContain('<i>a</i> + (−<i>a</i>) = 0');
    });

    it('rejects a pair of different signed magnitudes', () => {
        const question = payload('opposite-quantity-story', false);
        const malformed = {
            ...question,
            problem: {...question.problem, data: {...data, oppositePair: {
                ...data.oppositePair, negative: data.unequalSignedPair.negative
            }}}
        };
        expect(() => renderToStaticMarkup(<OppositeQuantityStoryCore payload={malformed} />)).toThrow('exact opposite pair');
    });
});
