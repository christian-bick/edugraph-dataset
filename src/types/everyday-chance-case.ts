export const everydayChanceApparatus = ['wheel', 'cards', 'device', 'tokens'] as const;

export type EverydayChanceCaseProblem = Readonly<{
    kind: 'everyday-chance-case';
    apparatus?: typeof everydayChanceApparatus[number];
    context: string;
    trial: string;
    outcomes: readonly Readonly<{id: string; label: string}>[];
    event: Readonly<{name: string; outcomeIds: readonly string[]}>;
    report: Readonly<{source: string; subject: string; interval: string; percent: number}>;
}>;
