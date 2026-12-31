import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {DividendPartitioningProblem} from '../../../../types/problems.ts';
import {OperationsDividendPartitionExplanationCore} from './view.tsx';

const data: DividendPartitioningProblem = {
    kind: 'dividend-partitioning',
    dividend: 231,
    divisor: 3,
    quotient: 77,
    parts: [{dividend: 210, quotient: 70}, {dividend: 21, quotient: 7}]
};

function render(isSolutionView: boolean, problemData = data) {
    return renderToStaticMarkup(<OperationsDividendPartitionExplanationCore config={{}} payload={{
        viewId: 'operations-dividend-partition-explanation',
        problem: {type: 'arithmetic', data: problemData, labels: []},
        targetLabels: [],
        seed: 1,
        isSolutionView
    }} />);
}

describe('division by partitioning the dividend', () => {
    it.each([false, true])('preserves the full division, dividend split and both exact partial equations in solution mode %s', isSolutionView => {
        const html = render(isSolutionView);
        expect(html).toContain('231 ÷ 3 = 77');
        expect(html).toContain('210 ÷ 3 = 70');
        expect(html).toContain('21 ÷ 3 = 7');
        expect(html.replace(/<[^>]*>/g, '')).toContain('231 = 210 + 21');
    });

    it('requires an explanation and reveals the group-size argument and the quotient recombination only in solution mode', () => {
        const question = render(false);
        const solution = render(true);
        expect(question).toContain('Explain in words why adding the two partial quotients gives the quotient of the original division.');
        expect(question).not.toContain('Each part divides exactly');
        expect(question).not.toContain('70 + 7 = 77');
        expect(solution).toContain('Each part divides exactly into groups of 3.');
        expect(solution).toContain('without any leftovers.');
        expect(solution).toContain('70 + 7 = 77');
    });

    it('rejects a partial quotient with the wrong divisor or parts that do not account for the full dividend', () => {
        expect(() => render(false, {...data, parts: [{dividend: 210, quotient: 42}, data.parts[1]]}))
            .toThrow('Expected two positive exact parts');
        expect(() => render(true, {...data, parts: [{dividend: 213, quotient: 71}, data.parts[1]]}))
            .toThrow('Expected two positive exact parts');
    });
});
