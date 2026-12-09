import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {SolidVolumeArgumentRelationsGeneratorSchema} from './spec.ts';

it('resolves a decomposition separately from an equal-area comparison', () => {
    const resolve = SolidVolumeArgumentRelationsGeneratorSchema.profile[1];
    expect(resolve([Area.Pyramid, Area.Prism, Area.ShapeDecomposition])).toEqual({solid: 'pyramid', style: 'derive'});
    expect(resolve([Area.Pyramid])).toEqual({solid: 'pyramid', style: 'compare'});
    expect(resolve([Area.Cone, Area.Pyramid, Area.Pi])).toEqual({solid: 'cone', style: 'derive'});
    expect(resolve([Area.Sphere, Area.Pi])).toEqual({solid: 'sphere', style: 'compare'});
});
