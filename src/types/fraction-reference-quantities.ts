/** A whole has a fixed number of equal parts of this size. */
export interface FractionReferenceQuantity {
    readonly partSize: number;
    readonly wholeSize: number;
    readonly selectedSize: number;
    /** The number of selected parts in each copy of the reference whole. */
    readonly selectedParts: readonly [number] | readonly [number, number];
}

interface FractionReferenceBase {
    readonly kind: 'fraction-reference-quantities';
    readonly numerator: number;
    readonly denominator: number;
}

export type FractionReferenceQuantitiesProblem = FractionReferenceBase & (
    | {readonly profile: 'one-whole' | 'across-wholes'; readonly quantities: readonly [FractionReferenceQuantity]}
    | {readonly profile: 'compare-whole-sizes'; readonly quantities: readonly [FractionReferenceQuantity, FractionReferenceQuantity]}
    | {readonly profile: 'compare-collections'; readonly quantities: readonly [FractionReferenceQuantity, FractionReferenceQuantity];
        readonly scaleFactor: 2}
);

export type FractionReferenceProfile = FractionReferenceQuantitiesProblem['profile'];
