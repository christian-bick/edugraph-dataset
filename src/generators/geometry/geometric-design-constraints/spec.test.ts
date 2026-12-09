import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeometricDesignConstraintsGeneratorSchema} from './spec.ts';

it('matches page, box and enclosure dimensions to the specified objectives', () => {
    const resolve = GeometricDesignConstraintsGeneratorSchema.profile[1];
    expect(resolve([Area.RelationSatisfaction, Area.Rectangle, Area.ProportionalScaling, Scope.TwoVariables])).toBe('page-grid');
    expect(resolve([Area.RelationSatisfaction, Area.RectangularPrism, Area.VolumeCalculation, Scope.ThreeVariables])).toBe('box');
    expect(resolve([Area.ConstrainedOptimization, Area.Rectangle, Area.PerimeterCalculation,
        Area.AreaCalculation, Scope.TwoVariables])).toBe('rectangular-yard');
});
