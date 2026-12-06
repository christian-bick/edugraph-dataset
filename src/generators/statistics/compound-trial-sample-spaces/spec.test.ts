import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {compoundEnumerationProfiles} from '../compound-chance-profiles.ts';
import {CompoundTrialSampleSpacesGeneratorSchema as schema} from './spec.ts';

it('resolves each exact trial and event bundle to its approved profile', () => {
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(schema.profile[2]).toHaveLength(2);
    for (const [labels, profile] of compoundEnumerationProfiles) expect(schema.profile[1]([...labels])).toBe(profile);
});
