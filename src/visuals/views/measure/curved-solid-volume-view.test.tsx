import {Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {CurvedSolidVolumeRelationsGenerator} from '../../../generators/measurement/curved-solid-volume-relations/generator.ts';
import {CurvedSolidVolumeView} from './curved-solid-volume-view.tsx';

describe('curved solid volume views', () => {
    it.each([
        [Area.Cone, 'V = πr²h / 3'],
        [Area.Cylinder, 'V = πr²h'],
        [Area.Sphere, 'V = 4πr³ / 3']
    ])('withholds the formula for %s recall and supplies it for solutions', (solid, formula) => {
        const {data} = new CurvedSolidVolumeRelationsGenerator().generate({solid});
        expect(renderToStaticMarkup(<CurvedSolidVolumeView data={data} mode="recall" answer={false}/>)).not.toContain(formula);
        expect(renderToStaticMarkup(<CurvedSolidVolumeView data={data} mode="recall" answer/>)).toContain(formula);
    });

    it('shows radius reduction from a diameter stated only in the story', () => {
        const {data} = new CurvedSolidVolumeRelationsGenerator().generate({solid: Area.Cone});
        const problem = {...data, givenDiameter: true};
        const question = renderToStaticMarkup(<CurvedSolidVolumeView data={problem} mode="execution" story answer={false}/>);
        const solution = renderToStaticMarkup(<CurvedSolidVolumeView data={problem} mode="execution" story answer/>);
        expect(question).toContain(`diameter ${2 * data.radius} cm`);
        expect(question).not.toContain('Radius =');
        expect(solution).toContain(`Radius = ${2 * data.radius} ÷ 2 = ${data.radius} cm`);
    });

    it('uses the cube root to recover the sphere radius', () => {
        const {data} = new CurvedSolidVolumeRelationsGenerator().generate({solid: Area.Sphere});
        const question = renderToStaticMarkup(<CurvedSolidVolumeView data={data} mode="inversion" answer={false}/>);
        const solution = renderToStaticMarkup(<CurvedSolidVolumeView data={data} mode="inversion" answer/>);
        expect(question).not.toContain('∛');
        expect(solution).toContain('∛(3V / 4π)');
    });
});
