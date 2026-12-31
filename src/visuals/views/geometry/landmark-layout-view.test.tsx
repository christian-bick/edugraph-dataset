import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {LandmarkLayoutsGenerator} from '../../../generators/geometry/landmark-layouts/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {LandmarkLayoutProblem} from '../../../types/problems.ts';
import {LandmarkLayoutView} from './landmark-layout-view.tsx';

setSeed('compare-maps');
const fixture = new LandmarkLayoutsGenerator().generate().data;

function render(task: 'location' | 'route', isSolutionView: boolean, data: LandmarkLayoutProblem = fixture) {
    return renderToStaticMarkup(<LandmarkLayoutView viewId="landmark-test" task={task} payload={{
        viewId: 'landmark-test', problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView
    }} />);
}

describe('landmark views', () => {
    it('keeps reference landmarks and candidates visible and marks the matching places only in solution', () => {
        const question = render('location', false);
        expect(question).toContain('Park map');
        expect(question).toContain('Rotated map');
        expect(question).toContain('Which letter marks');
        expect(question.match(/>Gate</g)).toHaveLength(2);
        expect(question).not.toContain('data-highlighted');
        const solution = render('location', true);
        expect(solution.match(/data-highlighted="true"/g)).toHaveLength(2);
        expect(solution).toContain('The north arrows show a quarter turn');
        expect(solution).toContain('data-role="location-result"');
    });

    it('shows the facing and ordered directions, then traces the route and names the destination', () => {
        const question = render('route', false);
        expect(question).toContain(`facing ${fixture.route.facing}`);
        expect(question).toContain(`Turn ${fixture.route.turn}`);
        expect(question).not.toContain('data-route-step');
        expect(question).not.toContain('data-role="route-result"');
        const solution = render('route', true);
        expect(solution.match(/data-route-step="true"/g)).toHaveLength(fixture.route.visited.length - 2);
        expect(solution).toContain(`to the ${fixture.route.destination}`);
    });

    it('rejects a route inconsistent with its starting direction or destination', () => {
        expect(() => render('route', true, {...fixture, route: {...fixture.route, visited: [[4, 4]]}}))
            .toThrow('Expected one consistent park map');
    });
});
