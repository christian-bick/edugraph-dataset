import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildLocusIntersectionConstraints} from '../../../../types/problem-guards/locus-intersection-constraints.ts';
import type {LocusConfiguration} from '../../../../types/locus-intersection-constraints.ts';
import {GeometryLocusSolvabilityCore} from './view.tsx';

const cases = [
    {arrangement: 'line-circle', distance: 4},
    {arrangement: 'two-circles', distance: 6, fixedRadius: 3},
    {arrangement: 'two-circles', distance: 4, fixedRadius: 7}
] as const satisfies readonly LocusConfiguration[];

it.each(cases)('shows exact limiting conditions for $arrangement at distance $distance', configuration => {
    const data = buildLocusIntersectionConstraints(configuration, 4);
    const render = (solved: boolean) => renderToStaticMarkup(<GeometryLocusSolvabilityCore payload={{
        problem: {type: 'shape', data, labels: []}, viewId: 'geometry-locus-solvability', isSolutionView: solved, seed: 1, targetLabels: []
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain(`Example with r = ${data.initialRadius} cm`);
    expect(q).not.toContain('type="range"');
    expect(q).not.toContain('locus-current-count');
    expect(q).not.toContain('admissible-locus-point');
    expect(s).toContain('locus-conditions-proof');
    expect(s).toContain('locus-current-count');
    expect(s).toContain('admissible-locus-point');
    for (const radius of data.tangentRadii) expect(s).toContain(`r = ${radius}`);
    expect(s.match(/data-role="locus-boundary-example"/g)).toHaveLength(data.arrangement === 'two-circles' ? 5 : 3);
});
