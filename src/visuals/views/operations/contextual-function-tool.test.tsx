import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {contextWorkspace, ContextualFunctionTool, sineWorkspace} from './contextual-function-tool.tsx';

it.each([
    ['linear', '2*x+3', '9 €'],
    ['quadratic', '2*x^2+3', '21 m²'],
    ['exponential', '2*3^x', '54 colonies']
] as const)('shows the blank tool grid and the worked %s trace in separate screenshots', (family, rule, output) => {
    const workspace = contextWorkspace({kind: 'contextual-function-workspace', family, coefficient: 2, other: 3, maxInput: 5, requestedInput: 3});
    const question = renderToStaticMarkup(<ContextualFunctionTool workspace={workspace} answer={false} />);
    const solution = renderToStaticMarkup(<ContextualFunctionTool workspace={workspace} answer />);
    expect(question).toContain('Coordinate grid for the function graph');
    expect(question).toContain('Input min');
    expect(question).not.toContain('trace-point');
    expect(question).not.toContain(rule);
    expect(question).not.toMatch(/<(form|button|input|select)\b/);
    expect(solution).toContain('Input min');
    expect(solution).toContain('trace-point');
    expect(solution).toContain(rule);
    expect(solution).toContain(output);
});

it('shows the radian setting in both screenshots and keeps the sine curve and trace in the solution', () => {
    const workspace = sineWorkspace({kind: 'unshifted-sine-model', amplitude: 5, period: 8, phase: 'early-descent'});
    const question = renderToStaticMarkup(<ContextualFunctionTool workspace={workspace} answer={false} />);
    const solution = renderToStaticMarkup(<ContextualFunctionTool workspace={workspace} answer />);
    expect(question).toContain('Radians');
    expect(question).toContain('Coordinate grid for the function graph');
    expect(question).not.toContain('sin(2*pi*x/8)');
    expect(question).not.toContain('trace-point');
    expect(solution).toContain('Radians');
    expect(solution).toContain('5*sin(2*pi*x/8)');
    expect(solution).toContain('trace-point');
    expect(solution).toContain('the predicted output is -5 cm');
    expect(solution).toContain('below equilibrium');
});
