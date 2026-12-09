import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SolidVolumeArgumentRelationsGenerator} from '../../../../generators/geometry/solid-volume-argument-relations/generator.ts';
import {SolidVolumeTask} from '../solid-volume-argument-tasks.tsx';

const generator = new SolidVolumeArgumentRelationsGenerator();

it.each([
    [{style: 'derive', solid: 'cylinder'}, 'prism', 'πr²h'],
    [{style: 'derive', solid: 'cone'}, 'pyramid', 'πr²h/3'],
    [{style: 'compare', solid: 'prism'}, 'prism', 'Bh'],
    [{style: 'compare', solid: 'cylinder'}, 'cylinder', 'Bh'],
    [{style: 'compare', solid: 'pyramid'}, 'pyramid', 'Bh/3'],
    [{style: 'compare', solid: 'cone'}, 'cone', 'Bh/3'],
    [{style: 'compare', solid: 'sphere'}, 'cylinder-minus-cone', '4πr³/3']
] as const)('shows the bodies for %j and withholds the argument until the solution', (profile, reference, formula) => {
    const {solid, style} = profile;
    const {data} = generator.generate({profile});
    const q = renderToStaticMarkup(<SolidVolumeTask data={data} answer={false}/>);
    const s = renderToStaticMarkup(<SolidVolumeTask data={data} answer/>);
    for (const html of [q, s]) {
        expect([...html.matchAll(/data-body="([^"]+)"/g)].map(match => match[1]))
            .toEqual([solid === 'sphere' ? 'hemisphere' : solid, reference]);
        expect(html).toContain('from above');
        expect(html).toContain(`z = ${data.height / 2} cm`);
    }
    expect(q).not.toContain('Worked answer');
    expect(s).toContain('Cavalieri');
    expect(s).toContain(formula);
    if (style === 'derive') expect(q).toContain('in terms of r and h');
    else if (solid !== 'sphere') {
        expect(q).toContain('Does that sideways shift change the volume?');
        expect(s).not.toContain('π');
    }
});

it('shows the dissection in the question and explains the shared-face argument in the solution', () => {
    const {data} = generator.generate({profile: {solid: 'pyramid', style: 'derive'}});
    const q = renderToStaticMarkup(<SolidVolumeTask data={data} answer={false}/>);
    const s = renderToStaticMarkup(<SolidVolumeTask data={data} answer/>);
    for (const name of ['Prism', 'Piece 1', 'Piece 2', 'Piece 3']) expect(q).toContain('>' + name + '</text>');
    const cuts = [...q.matchAll(/<polygon points="([^"]+)" stroke="#9a3412"/g)];
    expect(cuts).toHaveLength(2);
    for (const [, points] of cuts) {
        const [a,b,c] = points!.split(' ').map(p => p.split(',').map(Number) as [number, number]);
        const base = Math.hypot(b![0]-a![0], b![1]-a![1]);
        const twiceArea = Math.abs((b![0]-a![0])*(c![1]-a![1]) - (b![1]-a![1])*(c![0]-a![0]));
        // The third projected vertex must be visibly clear of the opposite edge.
        expect(twiceArea/base).toBeGreaterThan(12);
    }
    expect(q).not.toContain('Bh/3');
    expect(s).toContain('share face ABC′');
    expect(s).toContain('Triangulate a polygonal base');
});
