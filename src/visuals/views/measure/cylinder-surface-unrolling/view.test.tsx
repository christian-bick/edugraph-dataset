import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {CylinderSurfaceProblem} from '../../../../types/curved-solid-surface-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {CylinderSurfaceUnrollingCore} from './view.tsx';

const viewId = 'cylinder-surface-unrolling';
const data: CylinderSurfaceProblem = {
    kind: 'curved-solid-surface-relations', solid: 'cylinder', unit: 'cm', radius: 4, height: 9,
    circumferencePiCoefficient: 8, diskAreaPiCoefficient: 16, lateralAreaPiCoefficient: 72,
    surfaceAreaPiCoefficient: 104
};

const render = (isSolutionView: boolean): string => {
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId, targetLabels: [], seed: 1, isSolutionView, problem: {type: 'measurement', data, labels: []}
    };
    return renderToStaticMarkup(<CylinderSurfaceUnrollingCore payload={payload} />);
};

const attribute = (fragment: string | undefined, name: string) => {
    expect(fragment).toBeDefined();
    return Number(fragment!.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1]);
};

it('draws an actual rectangle proportional to circumference and height with tangent disk bases', () => {
    const html = render(false);
    const rectangle = html.match(/<rect data-part="lateral-rectangle"[^>]+>/)?.[0];
    const topDisk = html.match(/<circle data-part="top-disk"[^>]+>/)?.[0];
    const bottomDisk = html.match(/<circle data-part="bottom-disk"[^>]+>/)?.[0];
    const width = attribute(rectangle, 'width');
    const height = attribute(rectangle, 'height');
    const top = attribute(rectangle, 'y');
    const diskRadius = attribute(topDisk, 'r');
    expect(width / height).toBeCloseTo(8 * Math.PI / 9);
    expect(width / diskRadius).toBeCloseTo(2 * Math.PI);
    expect(attribute(bottomDisk, 'r')).toBe(diskRadius);
    expect(attribute(topDisk, 'cy') + diskRadius).toBeCloseTo(top);
    expect(attribute(bottomDisk, 'cy') - diskRadius).toBeCloseTo(top + height);
});

it('keeps the components visible and withholds the exact calculations until solution mode', () => {
    const question = render(false);
    const solution = render(true);
    for (const html of [question, solution]) {
        expect(html).toContain('Top disk');
        expect(html).toContain('Bottom disk');
        expect(html).toContain('data-part="lateral-rectangle"');
        expect(html).toContain('r = 4 cm');
        expect(html).toContain('h = 9 cm');
    }
    expect(question).toContain('Width = base circumference');
    expect(question).not.toContain('8π cm');
    expect(question).not.toContain('104π cm²');
    expect(solution).toContain('Width = 8π cm');
    expect(solution).toContain('C = 2πr = 2π × 4 cm = 8π cm');
    expect(solution).toContain('Rectangle area = C × h = 8π cm × 9 cm = 72π cm²');
    expect(solution).toContain('One disk area = πr² = π(4 cm)² = 16π cm²');
    expect(solution).toContain('72π cm² + 2 × 16π cm² = <strong>104π cm²</strong>');
});
