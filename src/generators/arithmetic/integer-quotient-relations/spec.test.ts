import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {IntegerQuotientRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves all three approved quotient tasks to their exact mathematical profiles', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.NS.A.2b-characterize-integer-quotients~')
        || id.startsWith('7.NS.A.2b-relocate-quotient-sign~'));
    const evaluator = createLabelDependencyEvaluator();
    const abilities = new Set<string>(Object.values(Ability));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        const signed = labels.includes(Scope.NumbersWithNegatives);
        const expectsRelocation = labels.includes(Area.FractionEquivalence);
        expect(config.profile).toBe(expectsRelocation ? 'relocate-sign' : signed ? 'signed-domain' : 'nonnegative-domain');
        const producer = [...spec.generalLabels, ...resolvedLabels];
        for (const label of labels.filter(label => !abilities.has(label))) {
            expect(producer.some(candidate => capabilitySatisfies(candidate, label)), label).toBe(true);
        }
        const annotations = evaluator.evaluate([...new Set([...labels, ...producer])]);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
