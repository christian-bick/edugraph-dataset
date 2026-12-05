import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {ChanceProcessGeneratorSchema as schema, spec} from './spec.ts';

it('matches both C.5 targets to their exact mathematical profile while leaving representation to the view', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.SP.C.5-'));
    const evaluator = createLabelDependencyEvaluator();
    expect(targets).toHaveLength(2);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const result = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        const ordering = labels.includes(Area.NumericOrder);
        expect(result.config.profile).toBe(ordering ? 'order-likelihood' : 'interpret-likelihood');
        expect(new Set([...spec.generalLabels, ...result.resolvedLabels])).toEqual(new Set(labels.filter(label =>
            label !== Scope.ProbabilityRepresentation && label !== Ability.Interpretation)));
        const annotations = evaluator.evaluate(labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
