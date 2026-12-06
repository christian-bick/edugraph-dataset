import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SignedProportionalLineGenerator} from '../../../../generators/algebra/signed-proportional-line/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {ProportionalUnitRateSlopeCore} from './view.tsx';

it.each([
    [502754735, true],
    [1829978099, false]
])('reads two non-origin points and distinguishes zero rise at seed %i', (seed, hasRise) => {
    setSeed(seed);
    const {data} = new SignedProportionalLineGenerator().generate({});
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<ProportionalUnitRateSlopeCore payload={{
        viewId: 'proportional-unit-rate-slope', isSolutionView,
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed
    }} />);
    const question = render(false);
    const points = [...question.matchAll(/data-role="proportional-graph-point" data-time="(\d+)"/g)];
    expect(points.map(point => Number(point[1]))).toEqual([data.slopeTriangle.start.x, data.slopeTriangle.end.x]);
    expect(points[0]![1]).not.toBe('0');
    expect(question).not.toContain('data-role="slope-run"');
    const solution = render(true);
    expect(solution).toContain('data-role="slope-run"');
    expect(solution.includes('data-role="slope-rise"')).toBe(hasRise);
    expect(data.slopeTriangle.rise !== 0).toBe(hasRise);
    if (!hasRise) expect(solution).toContain('Position stays the same as time increases.');
});
