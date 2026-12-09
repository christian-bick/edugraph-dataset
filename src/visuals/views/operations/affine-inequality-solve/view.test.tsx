import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {AffineSolutionSetTask} from '../affine-solution-set-task.tsx';

it('compares expressions in both modes and reverses the sign after division by negative one', () => {
    const data = {
        kind: 'inequality', leftCoefficient: 4, leftConstant: 8, rightCoefficient: 5, rightConstant: 14,
        comparison: '≥', solution: 'below', inclusive: true, threshold: {numerator: -6, denominator: 1}
    } as const;
    for (const answer of [false, true]) {
        const html = renderToStaticMarkup(<AffineSolutionSetTask data={data} answer={answer}/>);
        expect(html).toContain('<p>4x + 8 ≥ 5x + 14</p>');
        expect(html).not.toContain('y =');
        if (answer) {
            expect(html).toContain('−x ≥ 6');
            expect(html).toContain('x ≤ -6');
        }
    }
});

it('shows a strict comparison between constants after the variable terms cancel', () => {
    const data = {
        kind: 'inequality', leftCoefficient: 1, leftConstant: -2, rightCoefficient: 1, rightConstant: 0,
        comparison: '<', solution: 'all', inclusive: false, threshold: null
    } as const;
    const html = renderToStaticMarkup(<AffineSolutionSetTask data={data} answer/>);
    expect(html).toContain('<p>x − 2 &lt; x</p>');
    expect(html).toContain('0 &lt; 2');
    expect(html).toContain('solution set is ℝ');
});
