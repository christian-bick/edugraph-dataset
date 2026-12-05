import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {calculationProfiles, RationalProblemCalculationsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves all approved targets precisely without owning a projection, tool, or learner ability', () => {
    const prefixes = ['7.NS.A.3-solve-rational-problems', '7.EE.B.3-choose-form', '7.EE.B.3-select-tool', '7.EE.B.3-assess-estimate'];
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => prefixes.some(prefix => id.startsWith(`${prefix}~`)));
    const projection = new Set<string>([...Object.values(Ability), Scope.ConversionRepresentation, Scope.Numberline, Scope.NumericalCalculator]);
    const evaluator = createLabelDependencyEvaluator();
    const profiles = new Set<string>();
    expect(targets).toHaveLength(19);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const [bundle] of calculationProfiles) {
        expect(bundle.every(label => !projection.has(label))).toBe(true);
    }
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        const producer = [...spec.generalLabels, ...resolvedLabels];
        expect(config.profile === 'tool').toBe(id.includes('select-tool'));
        expect(config.profile === 'estimate').toBe(id.includes('assess-estimate'));
        expect(config.profile === 'decimal-form').toBe(labels.includes(Area.DecimalEquivalence));
        expect(config.profile === 'percentage-form').toBe(labels.includes(Area.PercentageEquivalence));
        expect(config.profile?.includes('-over-') ?? false).toBe(labels.includes(Area.FractionNotation));
        for (const label of labels.filter(label => !projection.has(label))) {
            expect(producer.some(candidate => capabilitySatisfies(candidate, label)), label).toBe(true);
        }
        const annotations = evaluator.evaluate([...new Set([...labels, ...producer])]);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
        profiles.add(config.profile!);
    }
    expect(profiles.size).toBe(11);
});
