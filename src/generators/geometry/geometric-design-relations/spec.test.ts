import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeometricDesignRelationsGeneratorSchema} from './spec.ts';

it.each([
    [Area.SymmetryRelation, 'mirror'], [Area.CongruenceRelation, 'fit'], [Area.SimilarityRelation, 'scale'],
    [Area.ParallelismRelation, 'parallel'], [Area.PerpendicularityRelation, 'perpendicular']
] as const)('uses the design constraint associated with %s', (label, profile) => {
    expect(GeometricDesignRelationsGeneratorSchema.relation[1]([label])).toBe(profile);
});
