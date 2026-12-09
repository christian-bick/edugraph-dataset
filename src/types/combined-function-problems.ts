import type {AlgebraicDomainBound, ArithmeticOperation, SignedRational} from './problems.ts';

export type FunctionRuleExpression =
    | Readonly<{kind: 'input'}>
    | Readonly<{kind: 'integer'; value: number}>
    | Readonly<{kind: 'binary'; operation: ArithmeticOperation; left: FunctionRuleExpression; right: FunctionRuleExpression}>
    | Readonly<{kind: 'square-root'; argument: FunctionRuleExpression}>
    | Readonly<{kind: 'exponential'; base: number; argument: FunctionRuleExpression}>;
export type FunctionInputInterval = Readonly<{
    kind: 'interval'; lower: AlgebraicDomainBound; upper: AlgebraicDomainBound; excluded: readonly SignedRational[];
}>;
export type FunctionInputSet = FunctionInputInterval | Readonly<{kind: 'empty'}>;
export type CombinedFunctionProblem = Readonly<{
    kind: 'combined-function-rules';
    f: Readonly<{rule: FunctionRuleExpression; domain: FunctionInputInterval}>;
    g: Readonly<{rule: FunctionRuleExpression; domain: FunctionInputInterval}>;
    arithmetic: Readonly<{
        operation: ArithmeticOperation;
        rule: FunctionRuleExpression;
        simplified: FunctionRuleExpression | null;
        denominatorZero: SignedRational | null;
        domain: FunctionInputSet;
    }>;
    composition: Readonly<{rule: FunctionRuleExpression; outerPreimage: FunctionInputInterval; domain: FunctionInputSet}>;
}>;
