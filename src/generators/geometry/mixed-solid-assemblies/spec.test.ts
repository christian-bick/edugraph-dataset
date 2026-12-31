import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {MixedSolidAssembliesGeneratorSchema} from './spec.ts';

it.each([
    [[Area.RectangularPrism, Area.Pyramid], 'prism-pyramid'],
    [[Area.RectangularPrism, Area.RightCircularCylinder, Area.Pi], 'prism-cylinder'],
    [[Area.RightCircularCylinder, Area.RightCircularCone, Area.Pi], 'cylinder-cone'],
    [[Area.RightCircularCylinder, Area.Sphere, Area.Pi], 'cylinder-caps']
] as const)('resolves %s to its matching-footprint assembly', (labels, shape) => {
    expect(extractConfig(MixedSolidAssembliesGeneratorSchema, [...labels]).config).toEqual({shape});
});
