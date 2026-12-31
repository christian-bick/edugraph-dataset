import {Area, Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {ShapeComposeShapesGenerator} from '../../../../generators/shape/shape-compose-shapes/generator.ts';
import {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ShapeComposeShapesProblem} from '../../../../types/problems.ts';
import {ShapeAssemblyDrawing} from '../shape-composition-geometry.tsx';
import {shapeCompositionLabel} from '../shape-composition-presentation.ts';
import {ShapeComposeShapesCore} from './view.tsx';

const data: ShapeComposeShapesProblem = {
    compositionTree: {
        kind: 'composite',
        shape: 'rectangle',
        inputs: [
            {kind: 'primitive', shape: 'triangle'},
            {kind: 'primitive', shape: 'triangle'}
        ]
    },
    compositionDepth: 1
};

const payload = (isSolutionView: boolean, seed = 42): ViewRenderPayload<'shape-compose-shapes'> => ({
    problem: {type: 'shape', data, labels: []},
    viewId: 'shape-compose-shapes',
    targetLabels: [],
    isSolutionView,
    seed
});

describe('shape-compose-shapes view', () => {
    it('derives neutral choices in Question Mode and identifies the answer in Solution Mode', () => {
        const question = renderToStaticMarkup(
            <ShapeComposeShapesCore config={{}} payload={payload(false)} />
        );
        const solution = renderToStaticMarkup(
            <ShapeComposeShapesCore config={{}} payload={payload(true)} />
        );

        expect(question).toContain('Which pieces can you join to make a rectangle?');
        expect(question).toContain('Two triangles');
        expect(question).toContain('Two circles');
        expect(question).not.toContain('border-green-600');
        expect(solution.match(/border-green-600/g)).toHaveLength(1);
        expect(solution).toContain('stroke="#ef4444"');
    });

    it('uses the render-seed parity to vary the answer position', () => {
        const even = renderToStaticMarkup(
            <ShapeComposeShapesCore config={{}} payload={payload(false, 0)} />
        );
        const odd = renderToStaticMarkup(
            <ShapeComposeShapesCore config={{}} payload={payload(false, 1)} />
        );

        expect(even.indexOf('Two triangles')).toBeLessThan(even.indexOf('Two circles'));
        expect(odd.indexOf('Two circles')).toBeLessThan(odd.indexOf('Two triangles'));
    });
});

describe('mental composition with exact assembly geometry', () => {
    const generator = new ShapeComposeShapesGenerator();

    it.each([
        Area.Rectangle, Area.Square, Area.Triangle, Area.Hexagon, Area.Trapezoid, Area.HalfCircle, Area.QuarterCircle,
        Area.Cube, Area.RectangularPrism, Area.Cone, Area.Cylinder
    ])('shows the neutral outline and reveals only the exact assembly in solution for %s', classify => {
        const {data} = generator.generate({classify, compositionStructure: Scope.SingleLevelComposition})!;
        const label = shapeCompositionLabel(data.compositionTree.shape);
        const question = renderToStaticMarkup(<ShapeComposeShapesCore config={{}} payload={{
            ...payload(false), problem: {type: 'shape', data, labels: []}
        }} />);
        const solution = renderToStaticMarkup(<ShapeComposeShapesCore config={{}} payload={{
            ...payload(true), problem: {type: 'shape', data, labels: []}
        }} />);
        const outline = renderToStaticMarkup(<ShapeAssemblyDrawing assembly={data.assembly}
            label={`${label} without seams`} neutral />);
        const assembly = renderToStaticMarkup(<ShapeAssemblyDrawing assembly={data.assembly}
            label={`${label} with joined pieces`} showParts />);
        expect(question).toContain(outline);
        expect(question).not.toContain('with joined pieces');
        expect(question).not.toContain('border-green-600');
        expect(solution).toContain(assembly);
        expect(solution.match(/border-green-600/g)).toHaveLength(1);
    });

    it('can project exact intermediate and target geometry for the full assembly contract', () => {
        const {data} = generator.generate({classify: Area.Cube, compositionStructure: Scope.MultiLevelComposition})!;
        const question = renderToStaticMarkup(<ShapeComposeShapesCore config={{}} payload={{
            ...payload(false), problem: {type: 'shape', data, labels: []}
        }} />);
        const solution = renderToStaticMarkup(<ShapeComposeShapesCore config={{}} payload={{
            ...payload(true), problem: {type: 'shape', data, labels: []}
        }} />);
        expect(question).toContain('rectangular prism without seams');
        expect(question).toContain('cube without seams');
        expect(solution).toContain('rectangular prism with joined pieces');
        expect(solution).toContain('cube with joined pieces');
    });
});
