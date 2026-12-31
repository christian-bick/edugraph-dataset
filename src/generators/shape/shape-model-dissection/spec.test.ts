import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {ShapeModelDissectionGenerator} from './generator.ts';

const generator = new ShapeModelDissectionGenerator();

it.each([
    [[Scope.TwoDimensional], 'tiles'],
    [[Scope.ThreeDimensional, Area.Cube], 'cubes'],
    [[Scope.ThreeDimensional, Area.RectangularPrism], 'boundary']
] as const)('resolves the mathematical inventory for %s', (scopes, model) => {
    const draw = generateWithLabels(generator, [...scopes]);
    expect(draw?.data.model).toBe(model);
    expect(draw?.labels).toEqual(scopes);
});

it('retains the specific cube evidence when its parent is also requested', () => {
    const draw = generateWithLabels(generator, [Scope.ThreeDimensional, Area.Cube, Area.RectangularPrism]);
    expect(draw?.data.model).toBe('cubes');
    expect(draw?.labels).toEqual([Scope.ThreeDimensional, Area.Cube]);
});
