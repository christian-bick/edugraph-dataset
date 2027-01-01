export type PairedEncounterProblem = Readonly<{
    kind: 'paired-encounters';
    count: number;
    context: 'handshakes' | 'team-matches' | 'class-projects';
}>;
