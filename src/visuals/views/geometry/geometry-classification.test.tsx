import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {QuadrilateralSideRelationsGenerator} from '../../../generators/geometry/quadrilateral-side-relations/generator.ts';
import {SolidFamilyAttributesGenerator} from '../../../generators/geometry/solid-family-attributes/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {ClassifyAngleOpeningCore} from './classify-angle-opening/view.tsx';
import {ClassifySolidPropertiesCore} from './classify-solid-properties/view.tsx';
import {QuadrilateralSideClassificationCore} from './quadrilateral-side-classification/view.tsx';
import {TriangleDualClassificationCore} from './triangle-dual-classification/view.tsx';

type ViewId = 'classify-angle-opening' | 'triangle-dual-classification' | 'quadrilateral-side-classification' | 'classify-solid-properties';
function payload<T extends ViewId>(viewId: T, data: ViewTypeMap[T], isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, problem: {type: 'shape', data, labels: []}, isSolutionView, seed: 1, targetLabels: []};
}

it.each([[55, 'acute'], [90, 'right'], [125, 'obtuse'], [180, 'straight'], [235, 'reflex']] as const)(
    'marks the same %s° sector in both modes and reveals the class in the answer', (angleMeasure, family) => {
        const data = {angleMeasure, openingStartDegrees: 43};
        const render = (solved: boolean) => renderToStaticMarkup(
            <ClassifyAngleOpeningCore config={{}} payload={payload('classify-angle-opening', data, solved)} />);
        const question = render(false), solution = render(true);
        for (const html of [question, solution]) {
            expect(html.match(/data-role="opening-arc"/g)).toHaveLength(3);
            expect(html).toContain('90 degree benchmark');
            expect(html).toContain('180 degree benchmark');
            const marked = html.match(/<path d="([^"]*)"[^>]*data-role="opening-arc"/)?.[1];
            expect(marked).toContain(`A 53 53 0 ${angleMeasure > 180 ? 1 : 0} 0`);
        }
        expect(question).not.toContain('opening measures');
        expect(solution).toContain(`<strong>${family}</strong>`);
    });

it('explains the side ticks and angle benchmark on the same triangle', () => {
    const data = {kind: 'triangle-side-angle-attributes', squaredSides: [9, 9, 18], rotationDegrees: 20} as const;
    const render = (solved: boolean) => renderToStaticMarkup(
        <TriangleDualClassificationCore config={{}} payload={payload('triangle-dual-classification', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) {
        expect(html.match(/data-role="equal-side-marks"/g)).toHaveLength(3);
        expect(html).toContain('data-role="largest-angle-guide"');
    }
    expect(question).not.toContain('isosceles');
    expect(solution).toContain('isosceles by sides');
    expect(solution).toContain('right by angles');
    expect(solution).toContain('matches the 90° guide');
});

it.each([
    ['parallelogram', 4, 'Parallelogram and trapezoid'], ['trapezoid', 2, 'Trapezoid'], ['kite', 0, 'Kite']
] as const)('uses the marked sides to explain the %s classification', (family, arrowCount, name) => {
    setSeed('side-class-view');
    const {data} = new QuadrilateralSideRelationsGenerator().generate({family});
    const render = (solved: boolean) => renderToStaticMarkup(
        <QuadrilateralSideClassificationCore config={{}} payload={payload('quadrilateral-side-classification', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const html of [question, solution]) {
        expect(html.match(/data-role="parallel-side-marks"/g) ?? []).toHaveLength(arrowCount);
        expect(html.match(/data-role="equal-side-marks"/g) ?? []).toHaveLength(family === 'kite' ? 4 : 0);
    }
    expect(question).not.toContain('Worked answer');
    expect(solution).toContain(`<strong>${name}.</strong>`);
});

it.each(['prism', 'pyramid', 'cylinder', 'cone', 'sphere'] as const)('renders and classifies each letter when sampling %s', family => {
    setSeed('solid-class-view');
    const {data} = new SolidFamilyAttributesGenerator().generate({family});
    const render = (solved: boolean) => renderToStaticMarkup(
        <ClassifySolidPropertiesCore config={{}} payload={payload('classify-solid-properties', data, solved)} />);
    const question = render(false), solution = render(true);
    for (const [index, shape] of data.solids.entries()) {
        const label = 'ABC'[index];
        expect(question).toContain(`aria-label="Solid ${label}"`);
        expect(question).not.toContain(`${label} is a ${shape.family}`);
        expect(solution).toContain(`<strong>${label} is a ${shape.family}.</strong>`);
    }
});
