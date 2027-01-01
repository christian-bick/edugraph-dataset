export type VariableSequenceProblem = Readonly<{
    kind: 'variable-sequence'; variable: 'a';
    rule: 'add' | 'multiply';
    amount: number;
}>;
