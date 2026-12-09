import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildContextualExpressionPart} from '../../../generators/algebra/contextual-algebra-expressions/generator.ts';
import {ContextualExpressionPart} from './contextual-expression-part.tsx';

it.each([
    {role: 'term' as const, rental: 'duration-dependent charge in dollars', tank: 'volume of water added during pumping'},
    {role: 'factor' as const, rental: 'number of rental hours', tank: 'number of minutes the pump runs'},
    {role: 'coefficient' as const, rental: '7 dollars per hour', tank: '7 liters per minute'}
])('interprets a marked $role in the stated situation', ({role, rental, tank}) => {
    for (const [kind, meaning] of [['hourly-rental', rental], ['tank-fill', tank]] as const) {
        const data = buildContextualExpressionPart({kind, fixed: 12, rate: 7}, role);
        const question = renderToStaticMarkup(<ContextualExpressionPart data={data} answer={false}/>);
        const solution = renderToStaticMarkup(<ContextualExpressionPart data={data} answer/>);
        expect(question).toContain('highlighted ' + role);
        expect(question).toContain('bg-amber-100');
        expect(question).not.toContain('Worked answer');
        expect(solution).toContain(meaning);
    }
});

it.each([
    {kind: 'savings' as const, meaning: 'accumulated balance multiplier', fixed: 'Only r and n'},
    {kind: 'culture' as const, meaning: 'population growth factor', fixed: 'period count n stay fixed'},
    {kind: 'kits' as const, meaning: 'number of pieces in one kit', fixed: 'contents a and b'},
    {kind: 'assembly' as const, meaning: 'work time in minutes for one unit', fixed: 'per-unit times a and b'}
])('asks for a complete composite quantity and explains its independence for $kind', ({kind, meaning, fixed}) => {
    const data = buildContextualExpressionPart({kind, originalOuter: 50, revisedOuter: 70}, 'composite');
    const question = renderToStaticMarkup(<ContextualExpressionPart data={data} answer={false}/>);
    const answer = renderToStaticMarkup(<ContextualExpressionPart data={data} answer/>);
    expect(question).toContain('Identify the complete factor');
    expect(question).toContain('50');
    expect(question).toContain('70');
    expect(question).not.toContain('bg-amber-100');
    expect(answer).toContain('bg-amber-100');
    expect(answer).toContain(meaning);
    expect(answer).toContain(fixed);
    if (kind === 'savings' || kind === 'culture') {
        expect(question).toContain('<sup>');
        expect(question).toContain('data-symbol-id="n"');
    }
});

it('rejects an incorrect node incidence or detached physical meaning', () => {
    const data = buildContextualExpressionPart({kind: 'tank-fill', fixed: 4, rate: 7}, 'factor');
    expect(() => renderToStaticMarkup(<ContextualExpressionPart data={{...data, part: {...data.part, referent: 'rental-duration'}}} answer/>)).toThrow();
});
