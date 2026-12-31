import { beforeEach, describe, expect, it } from 'vitest';
import { ShapeEnvShapesGenerator } from './generator.ts';
import { setSeed } from '../../../lib/random.ts';
import { Area, Scope } from 'edugraph-ts';
import { generateWithLabels } from '../../../lib/utils.ts';
import { spec } from './spec.ts';

describe('ShapeEnvShapesGenerator Spec Integration', () => {
    let generator: ShapeEnvShapesGenerator;

    beforeEach(() => {
        generator = new ShapeEnvShapesGenerator();
        setSeed(42);
    });

    it('should generate clock env-shape from Area.Circle label', () => {
        const stub = generateWithLabels(generator, [
            Area.Circle,
            Area.ShapeNaming,
            Scope.PhysicalGeometry
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('circle');
        expect(stub!.data.target).toBe('clock');
    });

    it('should generate window env-shape from Area.Square label', () => {
        const stub = generateWithLabels(generator, [
            Area.Square,
            Area.ShapeNaming,
            Scope.PhysicalGeometry
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('square');
        expect(stub!.data.target).toBe('window');
    });

    it('should generate table env-shape from Area.Rectangle label', () => {
        const stub = generateWithLabels(generator, [
            Area.Rectangle,
            Area.ShapeNaming,
            Scope.PhysicalGeometry
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('rectangle');
        expect(stub!.data.target).toBe('table');
    });

    it('should generate pennant env-shape from Area.Triangle label', () => {
        const stub = generateWithLabels(generator, [
            Area.Triangle,
            Area.ShapeNaming,
            Scope.PhysicalGeometry
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({ answer: 'triangle', target: 'pennant' });
    });

    it('should generate honeycomb env-shape from Area.Hexagon label', () => {
        const stub = generateWithLabels(generator, [
            Area.Hexagon,
            Area.ShapeNaming,
            Scope.PhysicalGeometry
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({ answer: 'hexagon', target: 'honeycomb cell' });
    });

    it.each([
        [Area.Cube, 'wooden block', 'cube'],
        [Area.Sphere, 'rubber ball', 'sphere'],
        [Area.Cone, 'party hat', 'cone'],
        [Area.Cylinder, 'food can', 'cylinder']
    ] as const)('preserves the physical shape labels for %s', (shape, target, answer) => {
        const labels = [shape, Area.ShapeNaming, Scope.PhysicalGeometry];
        const stub = generateWithLabels(generator, labels);
        expect(stub?.data).toEqual({target, answer});
        expect([...spec.generalLabels, ...(stub?.labels ?? [])]).toEqual(expect.arrayContaining(labels));
    });

    it('requires an explicit physical context for solids while keeping ordinary face-identification routes', () => {
        const rule = spec.compatibility![0];
        const allows = (shape: Area, physical: boolean) => rule.predicate({
            has: (scope, label) => scope === 'target' && label === Scope.PhysicalGeometry && physical,
            exact: (scope, label) => scope === 'generator' && label === shape
        });
        for (const solid of [Area.Cube, Area.Sphere, Area.Cone, Area.Cylinder]) {
            expect(allows(solid, false)).toBe(false);
            expect(allows(solid, true)).toBe(true);
        }
        expect(allows(Area.Rectangle, false)).toBe(true);
    });
});
