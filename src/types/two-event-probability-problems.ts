export type TwoEventProbabilityProblem = Readonly<{
    profile: 'independence' | 'conditional' | 'combined' | 'classical' | 'addition' | 'multiplication';
    context: 'cards' | 'tickets';
    both: number;
    onlyA: number;
    onlyB: number;
    neither: number;
    reversed: boolean;
}>;

export type EventSetDescriptionProblem = Readonly<{
    operation: 'attributes' | 'union' | 'intersection' | 'complement';
    universe: readonly number[];
    first: readonly number[];
    second: readonly number[];
    threshold: number;
    excluded: 'A' | 'B';
    highlight: readonly number[];
}>;
