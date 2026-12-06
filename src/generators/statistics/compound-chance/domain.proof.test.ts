import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isCompoundChanceProblem} from '../../../types/problem-guards/compound-chance.ts';
import {cardEvent, compoundProbability, designCompoundSimulation, diceEvent, enumerateCompoundTrial, estimateCompoundSimulation,
    identifyCompoundEvent, procedures} from '../compound-chance-domain.ts';

it('proves complete uniform counting universes, exact event subsets and both complete coin sample spaces', () => {
    const diceCount = compoundProbability(diceEvent({kind: 'sum', total: 7}));
    expect(diceCount.evidence.outcomes).toHaveLength(36);
    expect(diceCount.evidence.matchingIndices).toEqual([5, 10, 15, 20, 25, 30]);
    expect(diceCount.probability).toEqual({numerator: 1, denominator: 6});
    const cardCount = compoundProbability(cardEvent({kind: 'color-and-face', color: 'red'}));
    expect(cardCount.evidence.outcomes).toHaveLength(52);
    expect(cardCount.evidence.matchingIndices).toEqual([23, 24, 25, 36, 37, 38]);
    expect(cardCount.probability).toEqual({numerator: 3, denominator: 26});
    const diceIdentification = identifyCompoundEvent(diceEvent({kind: 'both-dice', face: 6}));
    expect(diceIdentification.evidence.matchingIndices).toEqual([35]);
    const cardIdentification = identifyCompoundEvent(cardEvent({kind: 'color-or-face', color: 'red'}));
    expect(cardIdentification.evidence.matchingIndices).toHaveLength(32);
    expect(cardIdentification.evidence.matchingIndices).toContain(10); // black jack
    expect(cardIdentification.evidence.matchingIndices).toContain(13); // red ace
    expect(cardIdentification.evidence.matchingIndices).not.toContain(0); // black ace
    const fixed = enumerateCompoundTrial('coin', {kind: 'fixed', rounds: 2});
    const stopped = enumerateCompoundTrial('coin', {kind: 'stopped', maximumRounds: 2, stopOn: 0});
    expect(fixed.records).toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
    expect(stopped.records).toEqual([[0], [1, 0], [1, 1]]);
    for (const data of [diceCount, cardCount, diceIdentification, cardIdentification, fixed, stopped]) {
        expect(isCompoundChanceProblem(data)).toBe(true);
    }
});

it('offers compatible designs for varied donor rates and stopping positions', () => {
    const positions = new Set<number>(), rateDigits = new Set<number>();
    for (const method of ['open', 'fixed', 'stopped', 'card'] as const) for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const {procedures: options, ...source} = designCompoundSimulation(method);
        expect(isCompoundChanceProblem({...source, procedures: options})).toBe(true);
        if (method === 'open') expect(options.map(option => option.kind)).toEqual(['fixed-donors', 'stopped-donors']);
        else expect(options.map(option => option.kind)).toEqual([procedures[method].kind]);
        for (const option of options) {
            if (option.kind === 'card') continue;
            const {typeADigits, otherDigits, typeAProbability} = option.model;
            expect([...typeADigits, ...otherDigits].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
            expect(10 * typeAProbability.numerator).toBe(typeADigits.length * typeAProbability.denominator);
            positions.add(option.kind === 'fixed-donors' ? option.trialLength + 1 : option.qualifyingPosition);
            rateDigits.add(typeADigits.length);
        }
    }
    expect(positions).toEqual(new Set([3, 4, 5]));
    expect(rateDigits).toEqual(new Set([2, 3, 4, 5, 6]));
});

it('proves all fixed and stopped donor outcomes and suffixes for every A/non-A tape of up to eight digits', () => {
    for (let width = 0; width <= 8; width++) {
        for (let bits = 0; bits < 2 ** width; bits++) {
            const word = width === 0 ? '' : bits.toString(2).padStart(width, '0');
            const tape = Array.from(word, digit => digit === '1' ? 0 : 9);
            for (const kind of ['fixed', 'stopped'] as const) {
                const data = estimateCompoundSimulation(procedures[kind], tape);
                const records = Array.from(word.matchAll(kind === 'fixed' ? /[01]{3}/g : /0*1/g), match => ({
                    start: match.index,
                    end: match.index + match[0].length,
                    hit: kind === 'fixed' ? match[0] === '000' : match[0].length >= 4,
                    observations: Array.from(match[0], digit => digit === '1' ? 'A' : 'non-A')
                }));
                if (!records.length) {
                    expect(data).toBeNull();
                    continue;
                }
                expect(isCompoundChanceProblem(data)).toBe(true);
                expect(data!.trials).toEqual(records.map(record => ({kind: 'donors', ...record})));
                const hits = records.filter(record => record.hit).length;
                const frequency = data!.frequency;
                expect(frequency.completedTrials).toBe(records.length);
                expect(frequency.hits).toBe(hits);
                expect(frequency.estimate.numerator * records.length).toBe(hits * frequency.estimate.denominator);
            }
        }
    }
});

it('accepts each deck code exactly once and preserves skipped pairs and incomplete card suffixes', () => {
    const codes = Array.from({length: 100}, (_, code) => String(code).padStart(2, '0')).join('');
    const data = estimateCompoundSimulation(procedures.card, Array.from(`${codes}6`, Number));
    expect(isCompoundChanceProblem(data)).toBe(true);
    expect(data!.trials).toHaveLength(52);
    for (const [index, trial] of data!.trials.entries()) {
        expect(trial).toMatchObject({kind: 'card', cardIndex: index, start: index * 2, end: index * 2 + 2});
    }
    expect(data!.frequency).toEqual({hits: 6, completedTrials: 52, estimate: {numerator: 3, denominator: 26}});

    const discarded = estimateCompoundSimulation(procedures.card, [9, 9, 2, 3, 7, 5, 0, 0, 6, 6, 4]);
    expect(isCompoundChanceProblem(discarded)).toBe(true);
    expect(discarded!.trials).toEqual([
        {kind: 'card', start: 0, end: 4, cardIndex: 23, hit: true},
        {kind: 'card', start: 4, end: 8, cardIndex: 0, hit: false}
    ]);
    expect(estimateCompoundSimulation(procedures.card, [9, 9, 5, 2, 1])).toBeNull();
});
