/** A symbolic solution branch is valid whenever its fixed quantities meet the condition. */
export type LiteralFormulaBranch = Readonly<{
    condition: string;
    result: string;
    reason: string;
}>;

export type LiteralFormulaProblem = Readonly<{
    name: string;
    equation: string;
    subject: string;
    domain: string;
    transformation: string;
    branches: readonly LiteralFormulaBranch[];
}>;
