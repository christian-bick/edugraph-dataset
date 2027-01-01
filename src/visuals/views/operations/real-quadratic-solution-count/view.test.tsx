import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {setSeed} from '../../../../lib/random.ts';
import generator from '../../../../generators/algebra/quadratic-equations/generator.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {RealQuadraticSolutionCountCore} from './view.tsx';

it('exposes the actual count and sign argument only in Solution Mode', () => {
    const observed = new Set<number>();
    for (let seed = 0; seed < 36; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation: 'real-solution-count'});
        const count = data.realSolutionSet!.distinctCount;
        observed.add(count);
        const payload: ViewRenderPayload<'real-quadratic-solution-count'> = {
            seed, viewId: 'real-quadratic-solution-count', isSolutionView: false, targetLabels: [],
            problem: {type: 'arithmetic', data, labels: []}
        };
        const question = renderToStaticMarkup(<RealQuadraticSolutionCountCore config={{}} payload={payload} />);
        const solution = renderToStaticMarkup(<RealQuadraticSolutionCountCore config={{}} payload={{...payload, isSolutionView: true}} />);
        expect(question).toContain('± √(');
        expect(question).not.toContain('Δ =');
        expect(solution).toContain('Δ =');
        const verdict = ['No distinct real solutions', 'One distinct real solution', 'Two distinct real solutions'][count];
        expect(solution).toContain(verdict);
        expect(question).not.toContain(verdict);
        if (count === 1) expect(solution).toContain('repeated root counts once');
    }
    expect(observed).toEqual(new Set([0, 1, 2]));
});
