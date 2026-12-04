import {expect, it} from 'vitest';
import {areaFixture} from '../../visuals/views/shape/polygon-area-fixtures.ts';
import {isPolygonAreaDissectionProblem} from './polygon-area.ts';

it('verifies the supplied area against the partition geometry', () => {
    const problem = areaFixture('concave');
    expect(isPolygonAreaDissectionProblem(problem)).toBe(true);
    expect(isPolygonAreaDissectionProblem({...problem, source: {...problem.source,
        area: {numerator: 0, denominator: 1}}})).toBe(false);
});
