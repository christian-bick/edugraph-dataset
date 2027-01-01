import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {RationalRootBoundariesGenerator} from '../../../../generators/number/rational-root-boundaries/generator.ts';
import {IrrationalRootCounterexampleCore} from './view.tsx';

it('withholds the chosen nonsquare and gives the exact divisibility proof in solution mode', () => {
    const {data} = new RationalRootBoundariesGenerator().generate({});
    const render = (solved: boolean) => renderToStaticMarkup(<IrrationalRootCounterexampleCore payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'irrational-root-counterexample', isSolutionView: solved, seed: 1, targetLabels: []
    }} />);
    expect(render(false)).not.toContain(`√${data.radicand}`);
    expect(render(false)).not.toContain('root-divisibility-proof');
    const solution = render(true);
    expect(solution).toContain(`√${data.radicand}`);
    expect(solution).toContain('Any prime dividing');
    expect(solution).toContain('consecutive squares');
    expect(solution).toContain('root-number-system-extension');
});
