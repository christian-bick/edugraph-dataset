import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isContextualExpressionPart} from '../../../types/problem-guards/contextual-expression-part.ts';
import {algebraicChildren} from '../../../types/problem-guards/algebra-syntax.ts';
import type {ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {buildContextualExpressionPart, ContextualAlgebraExpressionsGenerator} from './generator.ts';

const generator = new ContextualAlgebraExpressionsGenerator();
function walk(node: Node): readonly Node[] {
    return [node, ...algebraicChildren(node).flatMap(walk)];
}
it.each(['term', 'factor', 'coefficient', 'composite'] as const)('supplies a genuine %s and a necessary quantitative referent', role => {
    const scenarios = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
        setSeed(seed);
        const {data} = generator.generate({role});
        setSeed(seed);
        expect(generator.generate({role}).data).toEqual(data);
        expect(isContextualExpressionPart(data)).toBe(true);
        expect(data.part.role).toBe(role);
        scenarios.add(data.scenario.kind);
        if (data.expression.kind === 'ordinary') {
            const node = walk(data.expression.root).find(n => n.id === data.part.nodeId)!;
            const parent = walk(data.expression.root).find(n => n.id === data.part.parentNodeId)!;
            expect(algebraicChildren(parent)).toContain(node);
            if (role === 'term') expect(node.kind === 'binary' && node.operation).toBe('multiplication');
            else if (role === 'factor') expect(node.kind === 'variable' && node.symbolId).toBe('x');
            else if (role === 'coefficient') {
                expect(node.kind === 'number' && node.value.numerator).toBe('rate' in data.scenario && data.scenario.rate);
                expect(parent.kind === 'binary' && parent.right.id).toBe(data.part.variablePartId);
            } else expect(node.kind === 'group' && node.expression.kind === 'binary' && node.expression.operation).toBe('addition');
        } else {
            expect(data.part.nodeId).toBe(data.expression.power.id);
            expect(data.expression.power.exponent).toEqual({id: 'periods', kind: 'variable', symbolId: 'n'});
            expect(data.symbols.find(s => s.symbolId === 'n')?.domain.kind).toBe('integer');
        }
    }
    expect(scenarios).toEqual(new Set(role === 'composite' ? ['savings', 'culture', 'kits', 'assembly'] : ['hourly-rental', 'tank-fill']));
});

it('allows exactly the same expressions to mean different physical quantities', () => {
    for (const role of ['term', 'factor', 'coefficient'] as const) {
        const rental = buildContextualExpressionPart({kind: 'hourly-rental', fixed: 10, rate: 3}, role);
        const tank = buildContextualExpressionPart({kind: 'tank-fill', fixed: 10, rate: 3}, role);
        expect(rental.expression).toEqual(tank.expression);
        expect(rental.part.referent).not.toBe(tank.part.referent);
    }
    for (const [first, second] of [['savings', 'culture'], ['kits', 'assembly']] as const) {
        const left = buildContextualExpressionPart({kind: first, originalOuter: 100, revisedOuter: 200}, 'composite');
        const right = buildContextualExpressionPart({kind: second, originalOuter: 100, revisedOuter: 200}, 'composite');
        expect(left.expression).toEqual(right.expression);
        expect(left.part.referent).not.toBe(right.part.referent);
    }
});

it('rejects a wrong coefficient referent, incomplete power, missing parent or incoherent context', () => {
    const rental = buildContextualExpressionPart({kind: 'hourly-rental', fixed: 10, rate: 3}, 'coefficient');
    const power = buildContextualExpressionPart({kind: 'savings', originalOuter: 100, revisedOuter: 200}, 'composite');
    for (const invalid of [null, {}, {...rental, part: {...rental.part, variablePartId: 'fixed'}},
        {...rental, part: {...rental.part, role: 'composite'}}, {...rental, scenario: {...rental.scenario, rate: 4}},
        {...power, part: {...power.part, nodeId: 'growth-base'}}, {...power, symbols: rental.symbols},
        {...power, expression: rental.expression}, {...rental, expression: power.expression},
        {...power, expression: {...power.expression, power: {id: 'unit-factor', base: 1, exponent: 2}}}]) {
        expect(isContextualExpressionPart(invalid)).toBe(false);
    }
    expect(() => buildContextualExpressionPart({kind: 'assembly', originalOuter: 2, revisedOuter: 2}, 'composite')).toThrow();
    expect(() => generator.generate({role: 'total'} as never)).toThrow();
    expect(() => generator.generate(null as never)).toThrow();
});
