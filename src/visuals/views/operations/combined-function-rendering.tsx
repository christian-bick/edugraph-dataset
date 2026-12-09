import type {ReactNode} from 'react';
import type {CombinedFunctionProblem, FunctionInputSet, FunctionRuleExpression as Expr} from '../../../types/combined-function-problems.ts';
import {isCombinedFunctionProblem} from '../../../types/problem-guards/combined-function.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

export function validateCombinedFunctions(id: string, data: unknown): asserts data is CombinedFunctionProblem {
    validateProblemData(id, data, ['kind', 'f', 'g', 'arithmetic', 'composition']);
    if (!isCombinedFunctionProblem(data)) throw new ViewValidationError(id, 'Expected valid component rules, combination evidence and real domains.');
}

export function inputSet(domain: FunctionInputSet): string {
    if (domain.kind === 'empty') return '∅';
    const lo = exactNumericValue(domain.lower.value), hi = exactNumericValue(domain.upper.value);
    if (lo === hi) return `{${lo}}`;
    const interval = `${domain.lower.inclusive ? '[' : '('}${lo}, ${hi}${domain.upper.inclusive ? ']' : ')'}`;
    return domain.excluded.length ? `${interval} ∖ {${domain.excluded.map(exactNumericValue).join(', ')}}` : interval;
}

export const operationSign = {addition: '+', subtraction: '−', multiplication: '·', division: '÷'} as const;
function precedence(node: Expr): number {
    return node.kind !== 'binary' ? 3 : node.operation === 'addition' || node.operation === 'subtraction' ? 1 : 2;
}
export function Rule({node, symbol = 'x', parent = 0}: {node: Expr; symbol?: string; parent?: number}): ReactNode {
    if (node.kind === 'input') return <i>{symbol}</i>;
    if (node.kind === 'integer') return node.value < 0 && parent ? `(${node.value})` : String(node.value);
    if (node.kind === 'square-root') return <>√(<Rule node={node.argument} symbol={symbol}/>)</>;
    if (node.kind === 'exponential') return <>{node.base}<sup><Rule node={node.argument} symbol={symbol}/></sup></>;
    const power = precedence(node);
    const groupRight = node.operation === 'subtraction' || node.operation === 'division' || (node.operation === 'multiplication'
        && node.right.kind === 'binary' && node.right.operation === 'division');
    const content = <><Rule node={node.left} symbol={symbol} parent={power}/> {operationSign[node.operation]} <Rule node={node.right}
        symbol={symbol} parent={power + Number(groupRight)}/></>;
    return power < parent ? <>({content})</> : content;
}

export function ComponentRules({data, sequential = false}: {data: CombinedFunctionProblem; sequential?: boolean}) {
    const entries = sequential ? [['g', data.g, 'x'], ['f', data.f, 'u']] as const : [['f', data.f, 'x'], ['g', data.g, 'x']] as const;
    return <div className="grid gap-2 rounded-lg bg-slate-100 px-4 py-3">{entries.map(([name, component, symbol]) =>
        <p key={name}><span className="mr-5 font-serif text-xl">{name}({symbol}) = <Rule node={component.rule} symbol={symbol}/></span>
            <span className="text-sm">{symbol} ∈ {inputSet(component.domain)}</span></p>)}</div>;
}
