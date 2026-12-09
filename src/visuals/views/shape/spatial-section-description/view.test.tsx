import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../../generators/geometry/spatial-solid-sections/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {SpatialSectionTask} from './task.tsx';
it('distinguishes axial sections of similar cones by their given dimensions', () => {
    for (const [seed, radius, height] of [[576570714, 2, 8], [375372815, 4, 16]] as const) {
        setSeed(seed);
        const {data} = generator.generate({solid: 'cone'});
        expect(data.orientation).toBe('vertical');
        expect(data.solid).toEqual({kind: 'cone', radius, height});
        const question = renderToStaticMarkup(<SpatialSectionTask data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<SpatialSectionTask data={data} answer/>);
        expect(question).toContain(`cone of radius ${radius} units and height ${height} units`);
        expect(question).not.toContain('isosceles triangle');
        expect(solution).toContain(`base diameter of ${2 * radius} units`);
        expect(solution).toContain(`isosceles triangle of height ${height} units`);
    }
});
it.each(['triangular-prism', 'triangular-pyramid', 'cylinder', 'cone', 'sphere'] as const)(
    'renders each %s orientation before and after the face-on reveal',
    solid => {
        const orientations = new Set();
        for (let i = 0; i < 36; i++) {
            setSeed(i);
            const {data} = generator.generate({solid});
            const q = renderToStaticMarkup(<SpatialSectionTask data={data} answer={false} />),
                s = renderToStaticMarkup(<SpatialSectionTask data={data} answer />);
            expect(q).toContain('shaded cutting plane');
            expect(q).not.toContain('section-trace');
            expect(q).not.toContain('Section viewed perpendicular');
            expect(s).toContain('section-trace');
            expect(s).toContain('Section viewed perpendicular');
            expect(s).toContain('Face-on section: ' + data.section.shape);
            expect(q + s).not.toMatch(/NaN|Infinity|undefined/);
            orientations.add(data.orientation);
        }
        expect(orientations.size).toBe(solid === 'cylinder' ? 3 : 2);
    }
);
