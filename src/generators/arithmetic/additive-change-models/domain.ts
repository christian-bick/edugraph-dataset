import type {AdditiveChangeProblem} from '../../../types/problems.ts';

type CollectionCounts = readonly [initialCount: number, changeCount: number];

function pairs(minimum: number, maximum: number): readonly CollectionCounts[] {
    return Array.from({length: maximum - minimum + 1}, (_, index) => minimum + index)
        .flatMap(initial => [1, 2, 3, 4].map(change => [initial, change] as const));
}

export const additiveChangeCounts = {
    addition: pairs(4, 8).filter(([initial, joined]) => initial + joined > 5 && initial + joined <= 10),
    subtraction: pairs(11, 14)
} as const satisfies Record<AdditiveChangeProblem['operation'], readonly CollectionCounts[]>;
