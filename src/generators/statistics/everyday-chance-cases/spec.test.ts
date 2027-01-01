import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isEverydayChanceCaseProblem} from '../../../types/problem-guards/everyday-chance-case.ts';
import {EverydayChanceCasesGenerator} from './generator.ts';
import {EverydayChanceCasesGeneratorSchema as schema, spec} from './spec.ts';

it('selects the exact experiment profile and leaves the reported probability representation to its view', () => {
    const targets = [...esa, ...msa].filter(({id}) => id.includes('-specify-random-event~') || id.includes('-media-description~'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([Area.ProbabilityEvent]);
    for (const {id, labels} of targets) {
        expect(schema.profile[1](labels)).toBe(id.includes('-media-description~') ? 'report' : 'experiment');
        expect(isEverydayChanceCaseProblem(generateWithLabels(new EverydayChanceCasesGenerator(), labels)?.data)).toBe(true);
    }
});
