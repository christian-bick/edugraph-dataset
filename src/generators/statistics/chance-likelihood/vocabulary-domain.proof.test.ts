import {expect, it} from 'vitest';
import {isChanceVocabularyProblem} from '../../../types/problem-guards/chance-process.ts';
import {colorOffsets} from '../chance-process-domain.ts';
import {vocabularyAbsentOffsets, vocabularyLikelihood, vocabularyPossiblePairs} from './vocabulary-domain.ts';

it('proves every vocabulary draw refers to all, some or none of the same four positive outcomes', () => {
    const witnesses = new Set<string>();
    for (const offset of colorOffsets) {
        for (const pair of vocabularyPossiblePairs) {
            for (const absent of vocabularyAbsentOffsets) {
                const data = vocabularyLikelihood(offset, pair, absent);
                expect(isChanceVocabularyProblem(data)).toBe(true);
                expect(data.experiment.outcomes).toHaveLength(4);
                expect(data.experiment.outcomes.every(({probability}) => probability.numerator === 1 && probability.denominator === 4)).toBe(true);

                const [certain, possible, impossible] = data.vocabularyEvents;
                expect(certain.outcomeIndices).toEqual([0, 1, 2, 3]);
                expect(possible.outcomeIndices).toEqual(pair);
                expect(impossible.outcomeIndices).toEqual([]);
                expect(certain.probability).toEqual({numerator: 1, denominator: 1});
                expect(possible.probability).toEqual({numerator: 1, denominator: 2});
                expect(impossible.probability).toEqual({numerator: 0, denominator: 1});
                expect(data.experiment.outcomes.every(({label}) => impossible.label !== `Land on ${label.toLowerCase()}`)).toBe(true);
                witnesses.add(JSON.stringify(data));
            }
        }
    }
    expect(witnesses.size).toBe(72);
});
