/** A whole-number input and its unique output under the same contextual rule. */
export type EverydayQuantityPair = Readonly<{input: number; output: number}>;

/** Both quantities scale by the same positive whole-number factor. */
export type EverydayProportionalScaling = Readonly<{
    reference: EverydayQuantityPair;
    target: EverydayQuantityPair;
    factor: number;
}>;

type EverydayQuantityRule = Readonly<{
    kind: 'everyday-quantity-rule';
    /** The output increase when the input increases by one. */
    amountPerInput: number;
    /** Distinct increasing positive inputs, with output = initialOutput + amountPerInput × input. */
    pairs: readonly [EverydayQuantityPair, EverydayQuantityPair, EverydayQuantityPair, EverydayQuantityPair];
}>;

/**
 * One contextual whole-number function. Only a direct-proportion profile can
 * supply a reference pair and a new pair for the proportional scaling task.
 */
export type EverydayQuantityRuleProblem = EverydayQuantityRule & (
    | Readonly<{
        context: 'notebook-price' | 'sticker-packs';
        initialOutput: 0;
        scaling?: EverydayProportionalScaling;
    }>
    | Readonly<{
        context: 'weekly-savings' | 'library-shelf';
        initialOutput: number;
        scaling?: never;
    }>
);
