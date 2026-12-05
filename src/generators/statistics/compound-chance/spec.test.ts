import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {compoundChanceProfiles, CompoundChanceGeneratorSchema as schema, spec} from './spec.ts';

it('matches exactly the thirteen approved target permutations and keeps representation in the views', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.SP.C.8'));
    const viewLabels = new Set<string>([...Object.values(Ability), Scope.ProbabilityRepresentation]);
    const evaluator = createLabelDependencyEvaluator();
    const covered = new Set<string>();
    expect(targets).toHaveLength(13);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        const producer = [...spec.generalLabels, ...resolvedLabels];
        expect(new Set(producer)).toEqual(new Set(labels.filter(label => !viewLabels.has(label))));
        expect(producer.includes(Scope.SimulationEvidence)).toBe(labels.includes(Area.MonteCarloEstimation));
        const annotations = evaluator.evaluate(labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
        covered.add(config.profile!);
    }
    expect(covered.size).toBe(compoundChanceProfiles.length);
});
