import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import metric from '../../../generators/geometry/plane-map-metric-relations/generator.ts';
import polygon from '../../../generators/geometry/polygon-symmetry-relations/generator.ts';
import triangles from '../../../generators/geometry/triangle-similarity-correspondences/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {PlaneIsometryClassificationTask} from './plane-isometry-classification/task.tsx';
import {PolygonSymmetryDescriptionTask} from './polygon-symmetry-description/task.tsx';
import {TriangleCorrespondenceExplanationTask} from './triangle-correspondence-explanation/task.tsx';

it('draws both triangles on a common scale and explicitly transfers each side and angle', () => {
    for (let i = 0; i < 8; i++) {
        setSeed(i);
        const {data} = triangles.generate({});
        const q = renderToStaticMarkup(<TriangleCorrespondenceExplanationTask data={data} answer={false} />);
        const s = renderToStaticMarkup(<TriangleCorrespondenceExplanationTask data={data} answer />);
        expect(q).toContain('Final image');
        expect(q).not.toContain('A maps to ');
        for (let j = 0; j < 3; j++) {
            expect(s).toContain('∠' + 'ABC'[j] + ' = ∠' + data.imageNames[j]);
            expect(s).toContain(data.imageNames[j] + data.imageNames[(j + 1) % 3]! + '/' + ['AB', 'BC', 'CA'][j]);
        }
    }
});
it('keeps classification answers out of the three coordinate rules until solution mode', () => {
    const {data} = metric.generate({});
    const q = renderToStaticMarkup(<PlaneIsometryClassificationTask data={data} answer={false} />);
    const s = renderToStaticMarkup(<PlaneIsometryClassificationTask data={data} answer />);
    for (const text of ['every distance', 'every angle', 'Map P', 'Map Q', 'Map R']) expect(q).toContain(text);
    expect(q).not.toContain('changes OA²');
    for (const text of ['every displacement stays the same', 'every angle is preserved', 'no longer perpendicular'])
        expect(s).toContain(text);
});
it.each(['rectangle', 'parallelogram', 'trapezoid', 'regular'] as const)(
    'shows all solved axes and identifies the identity rotation for %s',
    shape => {
        for (let i = 0; i < 10; i++) {
            setSeed(i);
            const {data} = polygon.generate({polygon: shape});
            const q = renderToStaticMarkup(<PolygonSymmetryDescriptionTask data={data} answer={false} />);
            const s = renderToStaticMarkup(<PolygonSymmetryDescriptionTask data={data} answer />);
            expect(q).not.toContain('stroke-dasharray');
            expect(q).not.toContain('A 0° turn works');
            expect(s.match(/stroke-dasharray/g)?.length ?? 0).toBe(data.axes.length);
            expect(s).toContain('A 0° turn works about any point');
            for (const angle of data.rotations) expect(s).toContain(angle + '°');
            if (!data.axes.length) expect(s).toContain('There is no reflection axis');
        }
    }
);
