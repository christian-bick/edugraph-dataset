import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {compoundIdentificationProfiles} from '../compound-chance-profiles.ts';
import {CompoundEventSubsetsGeneratorSchema as schema} from './spec.ts';

it('resolves each exact trial and event bundle to its approved profile', () => {
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(schema.profile[2]).toHaveLength(6);
    for (const [labels, profile] of compoundIdentificationProfiles) expect(schema.profile[1]([...labels])).toBe(profile);
});

it('resolves descriptive event operations separately from legacy identification', () => {
    const labels = [Area.ProbabilityEvent, Area.SampleSpace];
    expect(schema.profile[1]([...labels, Area.SubsetIdentification])).toBe('attributes');
    expect(schema.profile[1]([...labels, Area.SetUnion])).toBe('union');
    expect(schema.profile[1]([...labels, Area.SetIntersection])).toBe('intersection');
    expect(schema.profile[1]([...labels, Area.SetComplement])).toBe('complement');
});
