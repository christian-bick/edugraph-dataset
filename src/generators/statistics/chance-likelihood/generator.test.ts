import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isChanceProcessProblem, isChanceVocabularyProblem} from '../../../types/problem-guards/chance-process.ts';
import {ChanceLikelihoodGenerator} from './generator.ts';
import {vocabularyLikelihood} from './vocabulary-domain.ts';

it('requires its profile and replays checked finite chance evidence', () => {
    const generator = new ChanceLikelihoodGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'order-likelihood' as never})).toThrow('Choose the assigned chance interpretation profile.');
    setSeed(26);
    const {data: problem} = generator.generate({profile: 'interpret-likelihood'});
    expect(isChanceProcessProblem(problem)).toBe(true);
    expect(isChanceVocabularyProblem(problem)).toBe(false);
    expect(problem.vocabularyEvents).toBeUndefined();
    expect(problem.assignment.probability.numerator).toBeLessThanOrEqual(problem.assignment.probability.denominator);
    setSeed(26);
    expect(generator.generate({profile: 'interpret-likelihood'}).data).toEqual(problem);
});

it('replays a same-spinner tuple through the original interpretation discriminator', () => {
    const generator = new ChanceLikelihoodGenerator();
    setSeed(12);
    const {data} = generator.generate({profile: 'same-spinner-subsets'});
    expect(isChanceVocabularyProblem(data)).toBe(true);
    expect(data.profile).toBe('interpret-likelihood');
    setSeed(12);
    expect(generator.generate({profile: 'same-spinner-subsets'}).data).toEqual(data);
});

it('rejects event tuples whose statements or subsets do not agree with the spinner', () => {
    const data = vocabularyLikelihood(0, [0, 1], 4);
    const [certain, possible, impossible] = data.vocabularyEvents;
    for (const invalid of [
        [impossible, possible, certain],
        [certain, {...possible, probability: {numerator: 1, denominator: 4}}, impossible],
        [certain, {...possible, label: 'Land on red or yellow'}, impossible],
        [certain, possible, {...impossible, label: 'Land on blue'}],
        [certain, possible],
        [certain, possible, {...impossible, id: possible.id}]
    ]) {
        expect(isChanceProcessProblem({...data, vocabularyEvents: invalid})).toBe(false);
        expect(isChanceVocabularyProblem({...data, vocabularyEvents: invalid})).toBe(false);
    }
    const conflictingAssignment = {...data, assignment: certain, likelihood: 'certain'};
    expect(isChanceVocabularyProblem(conflictingAssignment)).toBe(false);
});
