import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {coordinatePolygonMeasures, directedSegmentRatio} from '../../../types/problem-guards/coordinate-measures.ts';
import {CoordinatePolygonMeasurement, CoordinateSegmentDivision} from './coordinate-measure-tasks.tsx';

it('shows ordered shares and endpoints, then locates and checks the exact division point in solution mode', () => {
    const data = directedSegmentRatio({x: 5, y: -1}, {x: -2, y: 4}, 1, 2);
    const question = renderToStaticMarkup(<CoordinateSegmentDivision data={data} answer={false}/>);
    for (const phrase of ['A = (5, −1)', 'B = (−2, 4)', 'AP : PB = 1 : 2', 'segment-direction']) expect(question).toContain(phrase);
    expect(question).not.toContain('Division point P');
    const solution = renderToStaticMarkup(<CoordinateSegmentDivision data={data} answer/>);
    for (const phrase of ['B − A = (−7, 5)', '1/3', '(8/3, 2/3)', 'BP : PA = 2 : 1', 'Division point P']) expect(solution).toContain(phrase);
});

it('shows all edges including a slanted closing edge and collects its exact radical contribution', () => {
    const data = coordinatePolygonMeasures('perimeter', [{x: 0, y: 0}, {x: 3, y: 0}, {x: 4, y: 2}, {x: 1, y: 3}]);
    const question = renderToStaticMarkup(<CoordinatePolygonMeasurement data={data} answer={false}/>);
    expect(question).toContain('D = (1, 3)');
    expect(question).not.toContain('square units');
    expect(question).not.toContain('Worked answer');
    const solution = renderToStaticMarkup(<CoordinatePolygonMeasurement data={data} answer/>);
    for (const text of ['AB has displacement', 'BC has displacement', 'CD has displacement', 'DA has displacement',
        'including DA', '3 + √5 + 2√10 units']) expect(solution).toContain(text);
});

it.each([
    {profile: 'triangle-area' as const, vertices: [{x: 0, y: 0}, {x: 3, y: 0}, {x: -2, y: 5}], result: '15/2 square units'},
    {profile: 'rectangle-area' as const, vertices: [{x: -2, y: 4}, {x: 0, y: 5}, {x: 2, y: 1}, {x: 0, y: 0}], result: '10 square units'}
])('uses signed coordinate products and square units for $profile', ({profile, vertices, result}) => {
    const data = coordinatePolygonMeasures(profile, vertices);
    const question = renderToStaticMarkup(<CoordinatePolygonMeasurement data={data} answer={false}/>);
    expect(question).toContain(profile === 'triangle-area' ? 'triangle' : 'rectangle');
    expect(question).not.toContain(result);
    const solution = renderToStaticMarkup(<CoordinatePolygonMeasurement data={data} answer/>);
    expect(solution).toContain(result);
    expect(solution).toContain('Include the edge back to A');
    expect(solution).toContain('twice the signed area');
});

it('rejects conflicting segment or polygon witnesses before rendering', () => {
    expect(() => renderToStaticMarkup(<CoordinateSegmentDivision data={{} as never} answer/>)).toThrow();
    expect(() => renderToStaticMarkup(<CoordinatePolygonMeasurement data={{profile: 'perimeter', vertices: [{x: 0, y: 1}]} as never} answer/>)).toThrow();
});
