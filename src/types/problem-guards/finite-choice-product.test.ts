import {describe, expect, it} from 'vitest';
import {finiteChoiceProduct, isFiniteChoiceProduct} from './finite-choice-product.ts';

const product = finiteChoiceProduct('picnic', [['Apple', 'Pear'], ['Water', 'Tea', 'Milk']]);

describe('finite product of two independent choices', () => {
    it('records each pair exactly once in order and gives the cardinality', () => {
        expect(product.combinations).toEqual([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]);
        expect(product.total).toBe(6);
        expect(isFiniteChoiceProduct(product)).toBe(true);
    });

    it.each([
        ['duplicate options', {...product, choices: [['Apple', 'Apple'], product.choices[1]]}],
        ['unknown options', {...product, choices: [['Plum', 'Pear'], product.choices[1]]}],
        ['unsupported size', finiteChoiceProduct('picnic', [['Apple', 'Pear'], ['Water', 'Tea']])],
        ['incorrect total', {...product, total: 5}],
        ['missing pair', {...product, combinations: product.combinations.slice(1)}],
        ['duplicate pair', {...product, combinations: [[0, 1], ...product.combinations.slice(1)]}],
        ['out-of-bounds pair', {...product, combinations: [[0, 3], ...product.combinations.slice(1)]}],
        ['unordered pairs', {...product, combinations: [...product.combinations].reverse()}]
    ])('rejects %s', (_, candidate) => {
        expect(isFiniteChoiceProduct(candidate)).toBe(false);
    });
});
