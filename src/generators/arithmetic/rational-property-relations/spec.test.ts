import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {spec as calculation} from '../../../visuals/views/operations/rational-property-strategy/spec.ts';
import {spec as story} from '../../../visuals/views/operations/rational-multistep-strategy-story/spec.ts';
import {propertyProfiles, RationalPropertyRelationsGeneratorSchema as schema} from './spec.ts';

it('resolves all approved targets to the exact mathematical strategy and complete numeric annotations', () => {
    const prefixes = ['7.NS.A.1d-apply-additive-properties', '7.NS.A.2c-apply-multiplicative-properties',
        '7.EE.B.3-select-calculation-strategy'];
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        prefixes.some(prefix => target.id.startsWith(`${prefix}~`)));
    const evaluator = createLabelDependencyEvaluator();
    const profiles = new Set<string>();
    expect(targets).toHaveLength(69);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const target of targets) {
        const [field] = normalizeSchemaChoices(schema, target.labels, 'generator');
        expect(field?.alternatives, target.id).toHaveLength(target.labels.includes(Area.Division) ? 2 : 1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, target.labels, {profile: field!.alternatives[0]!.labels});
        const {law, form, signed} = config.profile!;
        expect(form === 'rational').toBe(target.id.startsWith('7.NS'));
        expect(signed).toBe(target.labels.includes(Scope.NumbersWithNegatives));
        expect(law.endsWith('after-subtraction')).toBe(target.labels.includes(Area.Subtraction));
        expect(law === 'replace-division' || law === 'distribute-quotient').toBe(target.labels.includes(Area.Division));
        const view = target.labels.includes(Ability.TextualReception) ? story : calculation;
        const labels = [...resolvedLabels, ...view.generalLabels];
        expect(view.generalLabels).toEqual(expect.arrayContaining([Scope.ArabicNumerals, Scope.Base10]));
        for (const label of target.labels) {
            expect(labels.some(candidate => capabilitySatisfies(candidate, label)), label).toBe(true);
        }
        const annotations = evaluator.evaluate(labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
        profiles.add(`${law}:${form}:${signed}`);
    }
    expect(profiles.size).toBe(39);
    expect(propertyProfiles).toHaveLength(41);
});
