import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {PercentQuantityProblem, RatioRational} from '../../../../types/problems.ts';
import {PercentBarExplanationCore} from './view.tsx';

const render = (percent: number, part: number, scaleFactor: RatioRational, isSolutionView: boolean) => {
    const data: PercentQuantityProblem = {
        kind: 'percent-quantity', percent, part: {numerator: part, denominator: 1}, whole: {numerator: 40, denominator: 1},
        perHundred: {numerator: percent, denominator: 100}, scaleFactor
    };
    return renderToStaticMarkup(<PercentBarExplanationCore payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'percent-bar-explanation', targetLabels: [], seed: 1, isSolutionView
    }} />);
};

it.each([
    [25, 10, {numerator: 1, denominator: 4}, [100, 25]],
    [100, 40, {numerator: 1, denominator: 1}, [100, 100]],
    [125, 50, {numerator: 5, denominator: 4}, [80, 100]]
] as const)('shows aligned bar lengths for %i%% of the reference and explains the ratio in the solution', (percent, part, scaleFactor, widths) => {
    const question = render(percent, part, scaleFactor, false);
    expect(Array.from(question.matchAll(/data-role="scaled-bar" style="width:(\d+)%"/g), match => Number(match[1]))).toEqual(widths);
    expect(question).not.toContain('share-explanation');
    expect(render(percent, part, scaleFactor, true)).toContain(`${part} : 40 = ${percent} : 100`);
});
