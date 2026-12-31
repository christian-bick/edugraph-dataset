export type FiniteChoiceProductContext = 'picnic' | 'outfit' | 'bookmark';
export type FiniteChoicePair = readonly [firstIndex: number, secondIndex: number];

/** One option from each category, with the exhaustive pairs in stable first-then-second order. */
export type FiniteChoiceProductProblem = Readonly<{
    kind: 'finite-choice-product';
    context: FiniteChoiceProductContext;
    choices: readonly [first: readonly string[], second: readonly string[]];
    combinations: readonly FiniteChoicePair[];
    total: number;
}>;
