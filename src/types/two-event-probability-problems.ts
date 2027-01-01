export type TwoEventProbabilityProblem = Readonly<{
    profile: 'independence' | 'conditional' | 'combined' | 'classical' | 'addition' | 'multiplication' | 'stage-independence';
    context: 'cards' | 'tickets';
    both: number;
    onlyA: number;
    onlyB: number;
    neither: number;
    reversed: boolean;
    stageDesign?: BinaryStageDesign;
}>;

export type BinaryStageDesign = Readonly<{blue: number; orange: number}>;
export type BinaryEventCounts = Pick<TwoEventProbabilityProblem, 'both' | 'onlyA' | 'onlyB' | 'neither'>;

export function orderedDrawCounts({blue, orange}: BinaryStageDesign, replacement: boolean): BinaryEventCounts {
    const removed = replacement ? 0 : 1;
    return {both: blue * (blue - removed), onlyA: blue * orange, onlyB: orange * blue, neither: orange * (orange - removed)};
}

export type EventSetDescriptionProblem = Readonly<{
    operation: 'attributes' | 'union' | 'intersection' | 'complement';
    universe: readonly number[];
    first: readonly number[];
    second: readonly number[];
    threshold: number;
    excluded: 'A' | 'B';
    highlight: readonly number[];
}>;
