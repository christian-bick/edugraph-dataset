import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {isChanceProcessProblem} from '../../../types/problem-guards/chance-process.ts';
import {colorOffsets} from './domain.ts';
import {ChanceProcessGeneratorSchema as schema} from './spec.ts';
import {constructUniformModel, uniformEventProbability, uniformEventSizes, uniformRules, uniformSizes} from './uniform-domain.ts';

it('resolves both real uniform model competencies to exactly their requested mathematical bundle', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.SP.C.7a-'));
    expect(targets).toHaveLength(2);
    for (const {id, labels} of targets) {
        const [field] = normalizeSchemaChoices(schema, labels, 'generator');
        expect(field?.alternatives, id).toHaveLength(1);
        const {config, resolvedLabels} = resolveSchemaChoices(schema, labels, {profile: field!.alternatives[0]!.labels});
        expect(config.profile).toBe(labels.includes(Area.SampleSpace) ? 'construct-uniform-model' : 'uniform-event-probability');
        expect(new Set(resolvedLabels)).toEqual(new Set(labels.filter(label => label !== Ability.ProcedureExecution)));
    }
});

it('proves complete equal-mass models for every supported number of sections and color layout', () => {
    for (const size of uniformSizes) {
        for (const offset of colorOffsets) {
            const data = constructUniformModel(size, offset);
            expect(isChanceProcessProblem(data)).toBe(true);
            const {outcomes} = data.experiment;
            expect(outcomes).toHaveLength(size);
            expect(new Set(outcomes.map(outcome => outcome.label)).size).toBe(size);
            expect(outcomes.map(outcome => outcome.probability)).toEqual(Array(size).fill({numerator: 1, denominator: size}));
            expect(data.uniformMass).toEqual({numerator: 1, denominator: size});
            expect(data.totalProbability).toEqual({numerator: 1, denominator: 1});
        }
    }
});

it('proves every even, odd and strictly-below event counts every qualifying outcome exactly once', () => {
    for (const size of uniformEventSizes) {
        for (const rule of uniformRules(size)) {
            const data = uniformEventProbability(size, rule);
            expect(isChanceProcessProblem(data)).toBe(true);
            expect(data.experiment.outcomes.map(outcome => outcome.label)).toEqual(Array.from({length: size}, (_, index) => String(index + 1)));
            const expected = data.experiment.outcomes.filter(({label}) => rule.kind === 'below' ? Number(label) < rule.threshold
                : Number(label) % 2 === (rule.kind === 'odd' ? 1 : 0));
            expect(data.assignment.outcomeIndices.map(index => data.experiment.outcomes[index])).toEqual(expected);
            expect(data.countLaw).toEqual({favorableCount: expected.length, totalCount: size});
            expect(data.assignment.probability.numerator * size).toBe(data.assignment.probability.denominator * expected.length);
        }
    }
    const valid = uniformEventProbability(6, {kind: 'even'});
    const partial = {outcomeIndices: [1, 3], probability: {numerator: 1, denominator: 3}};
    expect(isChanceProcessProblem({...valid, assignment: {...valid.assignment, ...partial}, countLaw: {favorableCount: 2, totalCount: 6}})).toBe(false);
    expect(isChanceProcessProblem({...valid, countLaw: {favorableCount: 3, totalCount: 5}})).toBe(false);
    const skewed = constructUniformModel(4, 0);
    const probabilities = [{numerator: 1, denominator: 2}, ...Array(3).fill({numerator: 1, denominator: 6})];
    expect(isChanceProcessProblem({...skewed, experiment: {...skewed.experiment, outcomes: skewed.experiment.outcomes.map((outcome, index) =>
        ({...outcome, probability: probabilities[index]}))}})).toBe(false);
});
