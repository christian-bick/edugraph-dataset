import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {orderedDrawCounts, type TwoEventProbabilityProblem} from '../../../../types/two-event-probability-problems.ts';
import {EventIndependenceProductTestCore} from './view.tsx';

const design = {blue: 4, orange: 3};
function render(data: TwoEventProbabilityProblem, isSolutionView: boolean) {
    const payload = {problem: {data}, isSolutionView} as ViewRenderPayload<'event-independence-product-test'>;
    return renderToStaticMarkup(<EventIndependenceProductTestCore payload={payload} />);
}

it('asks for both calculations and reveals separately classified exact proofs in solution mode', () => {
    const data: TwoEventProbabilityProblem = {profile: 'stage-independence', context: 'cards', reversed: false,
        stageDesign: design, ...orderedDrawCounts(design, true)};
    const question = render(data, false);
    expect(question).toContain('4 blue cards');
    expect(question).toContain('3 orange cards');
    expect(question).toContain('set the first draw aside');
    expect(question).not.toContain('stage-product-proof');
    const solution = render(data, true);
    expect(solution.match(/stage-product-proof/g)).toHaveLength(2);
    expect(solution).toContain('the events are independent');
    expect(solution).toContain('the events are dependent');
    expect(solution).toContain('Ordered draw counts');
});

it('rejects malformed stage evidence and retains the existing four-count surface', () => {
    const flat: TwoEventProbabilityProblem = {profile: 'independence', context: 'tickets', reversed: false,
        both: 6, onlyA: 4, onlyB: 9, neither: 6};
    expect(render(flat, false)).not.toContain('stage-product-proof');
    expect(() => render({...flat, profile: 'stage-independence'}, false)).toThrow('Expected a two-draw experiment');
    expect(() => render({...flat, profile: 'stage-independence', stageDesign: design}, false))
        .toThrow('Ordered counts must agree');
});
