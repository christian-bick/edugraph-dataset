import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {ElementaryPrimitivesGenerator} from './generator.ts';
import {ElementaryPrimitivesGeneratorSchema, spec} from './spec.ts';

it('selects the exact three integration capabilities', () => {
    const source = new ElementaryPrimitivesGenerator();
    const profiles = [
        [[Area.Antidifferentiation], 'family'],
        [[Area.Antidifferentiation, Area.DefiniteIntegral, Area.FundamentalTheoremOfCalculus], 'definite'],
        [[Area.Antidifferentiation, Area.DefiniteIntegral, Area.LogarithmicDerivativeIdentity], 'reciprocal']
    ] as const;
    expect(findSchemaFallbackContractIssues(ElementaryPrimitivesGeneratorSchema)).toEqual([]);
    for (const [labels, task] of profiles) expect(generateWithLabels(source, [...labels], spec)?.data.task).toBe(task);
});
