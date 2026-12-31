import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ElementaryRadicalProblem} from '../../../../types/problems.ts';
import {RootIndexExplanationCore} from './view.tsx';

const root = (index: 2 | 3, radicand: number, value: number): ElementaryRadicalProblem =>
    ({kind: 'perfect-power-root', index, radicand, value});

function render(data: ElementaryRadicalProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<RootIndexExplanationCore payload={{viewId: 'root-index-explanation',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('shows the radical without revealing its value or its defining power in the question', () => {
    const html = render(root(3, -64, -4), false);
    expect(html).toContain('data-role="radical">∛(−64)</p>');
    expect(html).toContain('Explain what the root index tells you');
    expect(html).not.toContain('data-role="defining-power"');
    expect(html).not.toContain('data-role="root-sign"');
});

it('explains the unwritten square-root index and the principal sign convention', () => {
    const html = render(root(2, 81, 9), true);
    expect(html).toContain('√81 = 9');
    expect(html).toContain('9<sup>2</sup> = 81');
    expect(html).toContain('unwritten index of 2');
    expect(html).toContain('Both 9 and −9 have the same square');
    expect(html).toContain('selects the nonnegative value');
});

it.each([
    [-64, -4, '(−4)<sup>3</sup> = −64', 'a negative cube root'],
    [125, 5, '5<sup>3</sup> = 125', 'a positive cube root'],
    [0, 0, '0<sup>3</sup> = 0', 'Zero cubed is zero']
] as const)('checks the defining cube and sign of %s', (radicand, value, power, sign) => {
    const html = render(root(3, radicand, value), true);
    expect(html).toContain(power);
    expect(html).toContain('The index 3 asks for the cube');
    expect(html).toContain(sign);
});

it('rejects the negative square-root value and a cube whose exact value is different', () => {
    expect(() => render(root(2, 81, -9), true)).toThrow('proper sign');
    expect(() => render(root(3, -64, 4), true)).toThrow('proper sign');
});
