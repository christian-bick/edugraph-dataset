import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-f-bf.ts';
import {CombinedFunctionRulesGenerator} from './generator.ts';
import {CombinedFunctionRulesGeneratorSchema as schema} from './spec.ts';

it('selects the mathematical relation requested by each F-BF.A.1 target', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => /^F-BF\.A\.1[bc]-/.test(t.id));
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const relation = labels.filter(label => label === Area.FunctionArithmetic || label === Area.FunctionComposition);
        expect(schema.profile[1](relation)).toBe(id.includes('1b-') ? 'arithmetic' : 'composition');
        expect(generateWithLabels(new CombinedFunctionRulesGenerator(), labels)?.data.kind).toBe('combined-function-rules');
    }
});
