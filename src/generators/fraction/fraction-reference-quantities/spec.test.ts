import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {FractionReferenceQuantitiesGeneratorSchema, spec} from './spec.ts';

it('selects separate mathematical profiles for each authored fraction relation', () => {
    const [supported, resolve, choices] = FractionReferenceQuantitiesGeneratorSchema.profile;
    expect(choices.map(labels => resolve([...labels]))).toEqual([
        'one-whole', 'compare-whole-sizes', 'across-wholes', 'compare-collections'
    ]);
    expect(new Set(choices.flat())).toEqual(new Set(supported));
    expect(choices.find(labels => labels.some(label => label === Area.ProportionalScaling))).toContain(Scope.ProperFractions);
    expect(choices.find(labels => labels.some(label => label === Scope.ImproperFractions))).toContain(Scope.NumbersSmaller100);
    expect(spec.generalLabels).toContain(Scope.EqualShares);
});
