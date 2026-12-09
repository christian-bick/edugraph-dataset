import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('describes a decision about similarities in the plane', () => {
    expect(spec.generalLabels).toEqual([Area.SimilarityRelation, Area.GeometricTransformations, Scope.TwoDimensional]);
});
