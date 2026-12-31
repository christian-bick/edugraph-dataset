import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {choiceGroupSizes, isFiniteChoiceProduct} from '../../../types/problem-guards/finite-choice-product.ts';
import {FiniteChoiceProductsGenerator} from './generator.ts';

const generator = new FiniteChoiceProductsGenerator();

it('draws every context and group-size profile with distinct options and exactly one of each pair', () => {
    const contexts = new Set<string>();
    const profiles = new Set<string>();
    const records = new Set<string>();
    for (let seed = 0; seed < 256; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isFiniteChoiceProduct(data)).toBe(true);
        const [first, second] = data.choices;
        const namedPairs = data.combinations.map(([a, b]) => `${first[a]} + ${second[b]}`);
        expect(new Set(namedPairs).size).toBe(first.length * second.length);
        expect(namedPairs.length).toBe(data.total);
        expect(data.total).toBeGreaterThan(5);
        expect(data.total).toBeLessThanOrEqual(10);
        contexts.add(data.context);
        profiles.add(`${first.length}x${second.length}`);
        records.add(JSON.stringify(data));
    }
    expect(contexts).toEqual(new Set(['picnic', 'outfit', 'bookmark']));
    expect(profiles).toEqual(new Set(choiceGroupSizes.map(([rows, columns]) => `${rows}x${columns}`)));
    expect(records.size).toBeGreaterThan(100);
});

it('replays the same choice groups and complete list at the same seed', () => {
    setSeed('finite-product');
    const first = generator.generate();
    setSeed('finite-product');
    expect(generator.generate()).toEqual(first);
});
