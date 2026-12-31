import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {RationalOperationContextsGenerator} from './generator.ts';
import {RationalOperationContextsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves each approved contextual operation with complete numeric evidence', () => {
    const prefixes = ['7.NS.A.1b-interpret-contextual-sum', '7.NS.A.2a-interpret-contextual-product', '7.NS.A.2b-interpret-contextual-quotient'];
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        prefixes.some(prefix => target.id.startsWith(prefix + '~')));
    const evaluator = createLabelDependencyEvaluator();
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const target of targets) {
        const operation = target.labels.includes(Area.Addition) ? 'addition'
            : target.labels.includes(Area.Multiplication) ? 'multiplication' : 'division';
        expect(normalizeSchemaChoices(schema, target.labels, 'generator')[0]?.alternatives).toHaveLength(operation === 'division' ? 3 : 1);
        const sample = generateWithLabels(new RationalOperationContextsGenerator(), target.labels)!;
        expect(sample.data.operation).toBe(operation);
        expect(sample.labels).toEqual(expect.arrayContaining(target.labels.filter(label => schema.operation[0].some(operand => operand === label))));
        const annotations = evaluator.evaluate([...new Set([...target.labels, ...spec.generalLabels!, ...sample.labels])]);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
