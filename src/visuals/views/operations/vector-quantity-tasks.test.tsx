import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {appliedVectorQuantity, geometricVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {AppliedVectorModelSolve, DisplacementComponentsCompute, VectorDirectedSegmentDraw, VectorQuantityClassify, VectorSymbolWrite} from './vector-quantity-tasks.tsx';

const data = geometricVectorQuantity('velocity', 'w', [2, 1], [-1, 5], 2, 8);
it.each([0, 1])('classifies a scalar reading and a complete vector report with stable letter order for seed %s', seed => {
    const question = renderToStaticMarkup(<VectorQuantityClassify data={data} answer={false} seed={seed}/>);
    const solution = renderToStaticMarkup(<VectorQuantityClassify data={data} answer seed={seed}/>);
    expect(question).toContain('8 m/s');
    expect(question).toContain('10 m/s');
    expect(question).toContain('northwest');
    expect(question).not.toContain('specifies a vector.');
    expect(solution).toContain((seed ? 'A' : 'B') + ' specifies a vector.');
    expect(solution).toContain('a magnitude alone');
});

it('asks for a scaled drawing and presents an oriented translated example only in the solution', () => {
    const question = renderToStaticMarkup(<VectorDirectedSegmentDraw data={data} answer={false}/>);
    const solution = renderToStaticMarkup(<VectorDirectedSegmentDraw data={data} answer/>);
    expect(question).toContain('Each grid square represents 2 m/s');
    expect(question).toContain('3 units west for every 4 units north');
    expect(question).not.toContain('Directed arrow from A to B');
    for (const text of ['Directed arrow from A to B', '10 ÷ 2 = 5 grid squares', 'another valid arrow']) expect(solution).toContain(text);
});

it('uses distinct vector and scalar symbols, and keeps terminal-minus-initial in component work', () => {
    const question = renderToStaticMarkup(<VectorSymbolWrite data={data} answer={false}/>);
    expect(question).not.toContain('‖');
    const written = renderToStaticMarkup(<VectorSymbolWrite data={data} answer/>);
    expect(written).toContain('‖<strong>w</strong>‖');
    const computed = renderToStaticMarkup(<DisplacementComponentsCompute data={data} answer/>);
    for (const text of ['initial point', 'terminal point', '⟨−1 − (2), 5 − (1)⟩', '⟨−3, 4⟩']) expect(computed).toContain(text);
});

it.each([
    {context: 'aircraft-wind' as const, known: [5, 4] as const, model: 'v(ground) − v(wind)', unit: 'm/s'},
    {context: 'ferry-current' as const, known: [1, 4] as const, model: 'v(water) + v(current)', unit: 'm/s'},
    {context: 'two-pulls' as const, known: [1, 4] as const, model: 'F(first cable) + F(second cable)', unit: 'N'},
    {context: 'hiking-legs' as const, known: [1, 4] as const, model: 'd(first leg) + d(second leg)', unit: 'km'}
])('uses physical roles to select and solve the $context relationship', ({context, known, model, unit}) => {
    const example = appliedVectorQuantity(context, known, [2, 0]);
    const question = renderToStaticMarkup(<AppliedVectorModelSolve data={example} answer={false}/>);
    const solution = renderToStaticMarkup(<AppliedVectorModelSolve data={example} answer/>);
    expect(question).toContain('Write a vector relationship');
    expect(question).not.toContain(model);
    for (const text of [model, '⟨3, 4⟩', '3 ' + unit + ' east and 4 ' + unit + ' north', '5 ' + unit]) expect(solution).toContain(text);
});

it('rejects contradictory geometry and physical models', () => {
    expect(() => renderToStaticMarkup(<VectorSymbolWrite data={{...data, gridMagnitude: 0}} answer/>)).toThrow();
    expect(() => renderToStaticMarkup(<AppliedVectorModelSolve data={{} as never} answer/>)).toThrow();
});
