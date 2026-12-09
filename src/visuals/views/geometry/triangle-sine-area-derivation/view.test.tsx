import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import producer from '../../../../generators/geometry/triangle-trigonometric-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {TriangleSineAreaDerivationTask} from '../triangle-trigonometric-tasks.tsx';

function labelPosition(html: string, label: string) {
    const match = html.match(new RegExp(`<text x="([^"]+)" y="([^"]+)"[^>]*>${label}</text>`));
    if (!match) throw new Error(`Missing diagram label ${label}`);
    return {x: Number(match[1]), y: Number(match[2])};
}

it('keeps the exterior altitude label outside the obtuse triangle in the reported solution', () => {
    setSeed(1814637821);
    const {data} = producer.generate({law: 'area', triangle: 'any', unknown: 'any'});
    expect(data.angles[0]).toBe(105);
    const html = renderToStaticMarkup(<TriangleSineAreaDerivationTask data={data} answer/>);
    const h = labelPosition(html, 'h');
    expect(h.x).toBeLessThan(labelPosition(html, 'C').x);
    expect(h.x).toBeLessThan(labelPosition(html, 'b').x);
    expect(html).toContain('h = b sin A');
    expect(html).toContain('bc sin A/2');
});

it.each(['acute', 'right', 'obtuse'] as const)('separates the side and altitude annotations in %s diagrams', triangle => {
    for (let seed = 0; seed < 32; seed++) {
        setSeed(71363 * seed);
        const {data} = producer.generate({law: 'area', triangle, unknown: 'any'});
        const html = renderToStaticMarkup(<TriangleSineAreaDerivationTask data={data} answer/>);
        const h = labelPosition(html, 'h'), b = labelPosition(html, 'b');
        expect(h.y - b.y).toBeGreaterThan(20);
        expect(h.x - labelPosition(html, 'C').x).toBeCloseTo(triangle === 'obtuse' ? -10 : 10);
    }
});
