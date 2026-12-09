import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('owns the circle, similarity and both transformation claims', () => {
    expect(spec.generalLabels).toEqual([Area.Circle, Area.SimilarityRelation, Area.Translation, Area.Dilation]);
});
