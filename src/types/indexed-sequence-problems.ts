/** A term rule is indexed on the integers from the first index, with an optional final index. */
export type IndexedSequenceProblem = Readonly<{
    kind: 'indexed-sequence';
    family: 'arithmetic' | 'geometric';
    firstIndex: number;
    lastIndex: number | null;
    firstTerm: number;
    common: number;
    terms: readonly Readonly<{index: number; value: number}>[];
    recurrence: Readonly<{initialIndex: number; initialValue: number; step: number}> | null;
    contextualModel: Readonly<{firstTerm: number; lastIndex: number}>;
    affineIndexLaw: Readonly<{coefficient: number; constant: number}> | null;
    sumNotation: readonly [first: string, ratio: string, count: string];
    geometricSum: Readonly<{firstTerm: number; ratio: number; count: number; sum: number}>;
}>;
