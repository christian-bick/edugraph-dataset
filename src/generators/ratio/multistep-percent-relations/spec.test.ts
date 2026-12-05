import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {MultistepPercentRelationsGenerator} from './generator.ts';
import {MultistepPercentRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves all three approved percent tasks and covers the numeric label dependencies', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        target.id.startsWith('7.RP.A.3-multistep-percent~'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const evaluator = createLabelDependencyEvaluator();
    for (const target of targets) {
        const expectedProfile = target.labels.includes(Area.PercentageRateApplication) ? 'apply-rate'
            : target.labels.includes(Area.AbsoluteNumberMagnitude) ? 'percent-error' : 'percent-change';
        expect(schema.profile[1](target.labels)).toBe(expectedProfile);
        const [domain] = normalizeSchemaChoices(schema, target.labels, 'generator');
        expect(domain?.alternatives).toHaveLength(1);
        const draw = generateWithLabels(new MultistepPercentRelationsGenerator(), target.labels);
        const labels = [...spec.generalLabels!, ...draw!.labels, Ability.TextualReception, Ability.ProcedureExecution];
        expect(labels).toEqual(expect.arrayContaining(target.labels));
        expect(labels.includes(Area.AbsoluteNumberMagnitude)).toBe(expectedProfile === 'percent-error');
        expect(labels.includes(Area.Subtraction)).toBe(expectedProfile !== 'apply-rate');
        expect(labels.includes(Scope.TwoOperands)).toBe(expectedProfile !== 'apply-rate');
        const annotations = evaluator.evaluate(labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
