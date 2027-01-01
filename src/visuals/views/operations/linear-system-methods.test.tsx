import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {PlanarLinearSystemsGenerator} from '../../../generators/algebra/planar-linear-systems/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {PlanarLinearSystemProblem} from '../../../types/problems.ts';
import {LinearSystemMethodChoiceCore} from './linear-system-method-choice/view.tsx';
import {LinearSystemTrialsCore} from './linear-system-trials/view.tsx';

type ViewId = 'linear-system-trials' | 'linear-system-method-choice';

function payload<T extends ViewId>(viewId: T, data: PlanarLinearSystemProblem, isSolutionView: boolean): ViewRenderPayload<T> {
    return {viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
}

it.each([false, true])('withholds the candidate values in paper or sheet mode (%s)', sheet => {
    setSeed('trial-mode');
    const {data} = new PlanarLinearSystemsGenerator().generate({profile: 'trials'});
    const render = (solved: boolean) => renderToStaticMarkup(
        <LinearSystemTrialsCore config={{sheet}} payload={payload('linear-system-trials', data, solved)} />);
    const question = render(false), solution = render(true);
    expect(question).not.toContain('Worked answer');
    expect(solution).toContain('Worked answer');
    if (sheet) {
        expect(question).toContain('Formula in B2');
        expect(question).toContain('Formula in C2');
        expect(question).not.toContain('<output');
        expect(solution).toContain('<output');
    } else {
        expect(question).toContain('Ordered trial pairs');
        expect(question).toContain('—');
        expect(solution).not.toContain('—');
    }
});

it('recommends trials only for an available exact hit and algebra for a crossing between grid lines', () => {
    const generator = new PlanarLinearSystemsGenerator();
    const seen = new Set<boolean>();
    for (let seed = 0; seed < 18; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'method-comparison'});
        const tableHit = data.trialStudy!.rows.some(row => row.matches);
        seen.add(tableHit);
        const render = (solved: boolean) => renderToStaticMarkup(
            <LinearSystemMethodChoiceCore config={{}} payload={payload('linear-system-method-choice', data, solved)} />);
        expect(render(false)).toContain('grid spacing');
        expect(render(false)).not.toContain('Worked answer');
        expect(render(true)).toContain(tableHit ? 'A short trial table works well' : 'Use algebra for the exact pair');
    }
    expect(seen).toEqual(new Set([true, false]));
});
