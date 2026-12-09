export type ContextQuantity = Readonly<{symbol: string; name: string; unit: string; cost: number}>;

export type ContextCondition = Readonly<{
    quantity: 'cost' | 'total';
    coefficients: readonly number[];
    relation: '=' | '<' | '≤' | '≥';
    bound: number;
}>;

/** Counts of named items share the same assignment across every symbolic condition. */
export type ContextualConstraintProblem = Readonly<{
    situation: string;
    quantities: readonly ContextQuantity[];
    conditions: readonly ContextCondition[];
    options: readonly (readonly number[])[];
}>;

export function satisfiesContextCondition(condition: ContextCondition, value: number): boolean {
    switch (condition.relation) {
        case '=': return value === condition.bound;
        case '<': return value < condition.bound;
        case '≤': return value <= condition.bound;
        case '≥': return value >= condition.bound;
    }
}
