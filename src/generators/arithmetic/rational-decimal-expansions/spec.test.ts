import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {divisionChoices, RationalDecimalExpansionsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves both sign profiles for each of the two decimal-expansion tasks', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.NS.A.2d-convert-with-long-division~')
        || id.startsWith('7.NS.A.2d-characterize-decimal-behavior~'));
    const evaluator = createLabelDependencyEvaluator();
    const abilities = new Set<string>(Object.values(Ability));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const fields = normalizeSchemaChoices(schema, labels, 'generator');
        const division = labels.includes(Area.DivisionStandardAlgorithm);
        const [facet, sign] = fields;
        expect(facet!.alternatives, id).toHaveLength(division ? 3 : 1);
        expect(sign!.alternatives, id).toHaveLength(1);
        for (const choice of facet!.alternatives) {
            const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {
                facet: choice.labels, sign: sign!.alternatives[0]!.labels
            });
            const profile = divisionChoices.find(candidate => candidate.facet === config.facet);
            expect(Boolean(profile)).toBe(division);
            if (!division) expect(config.facet).toBe('decimal-behavior');
            for (const pair of profile?.pairs ?? []) {
                const divisors = [...new Set(pair.map(([, denominator]) => String(denominator).length))];
                expect(resolvedLabels).toContain(Scope.SingleDigitDividend);
                for (const [index, label] of [Scope.SingleDigitDivisor, Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor].entries())
                    expect(resolvedLabels.includes(label)).toBe(divisors.includes(index + 1));
            }
            expect(config.sign).toBe(labels.includes(Scope.NumbersWithNegatives) ? -1 : 1);
            const producer = [...spec.generalLabels, ...resolvedLabels];
            for (const label of labels.filter(label => !abilities.has(label))) {
                expect(producer.some(candidate => capabilitySatisfies(candidate, label)), label).toBe(true);
            }
            const annotations = evaluator.evaluate([...new Set([...labels, ...producer])]);
            expect(annotations.errors).toEqual([]);
            expect(annotations.conflicts).toEqual([]);
            expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
        }
    }
});
