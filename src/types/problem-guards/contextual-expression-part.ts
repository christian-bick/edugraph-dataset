import type {ContextualExpressionPartProblem, ContextualPartReferent, ExpressionPartRole, ExpressionPartScenario} from '../contextual-algebra-expression-problems.ts';
import type {AlgebraicSymbolDeclaration, ExactSymbolicExpressionNode as Node} from '../problems.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isAlgebraicExpressionSyntax} from './algebra-syntax.ts';
import {isRecord, isSafeInteger} from './values.ts';

const positive = (v: unknown): v is number => isSafeInteger(v) && v > 0;
const isRole = (v: unknown): v is ExpressionPartRole => v === 'term' || v === 'factor' || v === 'coefficient' || v === 'composite';
function isScenario(v: unknown): v is ExpressionPartScenario {
    if (!isRecord(v)) return false;
    if (v.kind === 'hourly-rental' || v.kind === 'tank-fill') return positive(v.fixed) && positive(v.rate);
    return (v.kind === 'savings' || v.kind === 'culture' || v.kind === 'kits' || v.kind === 'assembly')
        && positive(v.originalOuter) && positive(v.revisedOuter) && v.originalOuter !== v.revisedOuter;
}

export function contextualSymbols(scene: ExpressionPartScenario): readonly AlgebraicSymbolDeclaration[] {
    const names = scene.kind === 'savings' || scene.kind === 'culture' ? ['P', 'r', 'n']
        : scene.kind === 'kits' || scene.kind === 'assembly' ? ['q', 'a', 'b'] : ['x'];
    return names.map(symbol => ({symbol, symbolId: symbol, domain: {
        kind: symbol === 'n' || symbol === 'q' || scene.kind === 'kits' ? 'integer' : 'rational',
        lower: {value: {numerator: 0, denominator: 1}, inclusive: true}, upper: null, excludedValues: []
    }}));
}

export function contextualPart(scene: ExpressionPartScenario, role: ExpressionPartRole): ContextualExpressionPartProblem['part'] {
    if (scene.kind === 'hourly-rental' || scene.kind === 'tank-fill') {
        const rental = scene.kind === 'hourly-rental';
        if (role === 'term') return {role, nodeId: 'duration-term', parentNodeId: 'total', referent: rental ? 'rental-charge' : 'added-volume'};
        if (role === 'factor') return {role, nodeId: 'duration', parentNodeId: 'duration-term', referent: rental ? 'rental-duration' : 'filling-time'};
        if (role === 'coefficient') return {role, nodeId: 'rate', parentNodeId: 'duration-term', variablePartId: 'duration',
            referent: rental ? 'hourly-price' : 'flow-rate'};
    } else if (role === 'composite') {
        const meanings: Record<typeof scene.kind, ContextualPartReferent> = {
            savings: 'balance-multiplier', culture: 'population-multiplier', kits: 'items-per-kit', assembly: 'minutes-per-unit'
        };
        return {role, nodeId: 'unit-factor', parentNodeId: 'total', referent: meanings[scene.kind]};
    }
    throw new RangeError('This expression does not supply the selected quantitative role.');
}

const symbolIs = (n: Node, id: string, symbol: string) => n.kind === 'variable' && n.id === id && n.symbolId === symbol;
const integerIs = (n: Node, id: string, value: number) => n.kind === 'number' && n.id === id
    && n.value.numerator === value && n.value.denominator === 1;
function ordinaryMatches(root: Node, scene: ExpressionPartScenario): boolean {
    if (root.kind !== 'binary' || root.id !== 'total') return false;
    const {left, right} = root;
    if ('rate' in scene) {
        return root.operation === 'addition' && integerIs(left, 'fixed', scene.fixed)
            && right.kind === 'binary' && right.id === 'duration-term' && right.operation === 'multiplication'
            && integerIs(right.left, 'rate', scene.rate) && symbolIs(right.right, 'duration', 'x');
    }
    if (scene.kind !== 'kits' && scene.kind !== 'assembly') return false;
    return root.operation === 'multiplication' && symbolIs(left, 'outer', 'q')
        && right.kind === 'group' && right.id === 'unit-factor' && right.expression.kind === 'binary'
        && right.expression.id === 'unit-sum' && right.expression.operation === 'addition'
        && symbolIs(right.expression.left, 'first-part', 'a') && symbolIs(right.expression.right, 'second-part', 'b');
}

export function isContextualExpressionPart(v: unknown): v is ContextualExpressionPartProblem {
    if (!isRecord(v) || !isScenario(v.scenario) || !isRecord(v.expression) || !isRecord(v.part) || !isRole(v.part.role)) return false;
    const symbols = contextualSymbols(v.scenario);
    if (!sameStatementEvidence(symbols, v.symbols)) return false;
    try {
        if (!sameStatementEvidence(contextualPart(v.scenario, v.part.role), v.part)) return false;
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
    const e = v.expression;
    if (e.kind === 'ordinary') return isAlgebraicExpressionSyntax(e.root, symbols) && ordinaryMatches(e.root, v.scenario);
    if ((v.scenario.kind !== 'savings' && v.scenario.kind !== 'culture') || e.kind !== 'scaled-symbolic-power' || e.id !== 'total'
        || !isRecord(e.power) || e.power.id !== 'unit-factor') return false;
    const {base, exponent} = e.power;
    return isAlgebraicExpressionSyntax(e.scale, symbols) && symbolIs(e.scale, 'outer', 'P')
        && isAlgebraicExpressionSyntax(exponent, symbols) && symbolIs(exponent, 'periods', 'n')
        && isAlgebraicExpressionSyntax(base, symbols) && base.kind === 'group' && base.id === 'growth-base'
        && base.expression.kind === 'binary' && base.expression.id === 'growth-factor'
        && base.expression.operation === 'addition' && integerIs(base.expression.left, 'one', 1)
        && symbolIs(base.expression.right, 'period-rate', 'r');
}
