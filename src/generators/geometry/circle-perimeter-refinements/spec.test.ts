import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {spec} from './spec.ts';

it('claims the diameter-ratio derivation and the similar construction', () => {
    expect(spec.generalLabels).toContain(Area.SimilarityRelation);
    expect(spec.generalLabels).toContain(Area.CircumferenceCalculation);
});
