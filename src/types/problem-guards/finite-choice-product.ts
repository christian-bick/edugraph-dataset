import type {FiniteChoiceProductContext, FiniteChoiceProductProblem} from '../finite-choice-product.ts';
import {isDenseArray, isRecord} from './values.ts';

export const availableChoiceGroups = {
    picnic: [
        ['Apple', 'Banana', 'Pear', 'Orange', 'Peach'],
        ['Water', 'Milk', 'Lemonade', 'Apple juice', 'Tea']
    ],
    outfit: [
        ['Striped shirt', 'Plain shirt', 'Checked shirt', 'Denim shirt', 'Polo shirt'],
        ['Cap', 'Beanie', 'Visor', 'Sun hat', 'Bucket hat']
    ],
    bookmark: [
        ['Blue paper', 'Gold paper', 'Green paper', 'Pink paper', 'White paper'],
        ['Star sticker', 'Moon sticker', 'Leaf sticker', 'Heart sticker', 'Flower sticker']
    ]
} as const satisfies Record<FiniteChoiceProductContext, readonly [readonly string[], readonly string[]]>;

/** Every product has more than five and at most ten distinct pairs. */
export const choiceGroupSizes = [[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]] as const;

export function finiteChoiceProduct(context: FiniteChoiceProductContext, choices: FiniteChoiceProductProblem['choices']): FiniteChoiceProductProblem {
    const [first, second] = choices;
    const combinations = first.flatMap((_, firstIndex) => second.map((_, secondIndex) => [firstIndex, secondIndex] as const));
    return {kind: 'finite-choice-product', context, choices, combinations, total: combinations.length};
}

function isChoiceGroup(value: unknown, pool: readonly string[]): value is readonly string[] {
    return isDenseArray(value) && new Set(value).size === value.length
        && value.every(option => typeof option === 'string' && pool.includes(option));
}

export function isFiniteChoiceProduct(value: unknown): value is FiniteChoiceProductProblem {
    if (!isRecord(value) || value.kind !== 'finite-choice-product' || typeof value.context !== 'string'
        || !Object.hasOwn(availableChoiceGroups, value.context)
        || !isDenseArray(value.choices) || value.choices.length !== 2 || !isDenseArray(value.combinations)) return false;

    const [firstPool, secondPool] = availableChoiceGroups[value.context as FiniteChoiceProductContext];
    const [first, second] = value.choices;
    if (!isChoiceGroup(first, firstPool) || !isChoiceGroup(second, secondPool)
        || !choiceGroupSizes.some(([rows, columns]) => first.length === rows && second.length === columns)
        || value.total !== first.length * second.length || value.combinations.length !== value.total) return false;

    return value.combinations.every((pair, index) => isDenseArray(pair) && pair.length === 2
        && pair[0] === Math.floor(index / second.length) && pair[1] === index % second.length);
}
