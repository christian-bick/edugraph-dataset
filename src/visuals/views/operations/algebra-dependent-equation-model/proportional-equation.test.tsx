import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, expect, it, vi} from 'vitest';
import {AlgebraCovariationGenerator} from '../../../../generators/algebra/algebra-covariation/generator.ts';
import {DirectProportionRelationsGenerator} from '../../../../generators/algebra/direct-proportion-relations/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DependentEquationCovariationProblem} from '../../../../types/problems.ts';
import {AlgebraCovariationBody} from '../algebra-covariation-view.tsx';
import type {AlgebraDependentEquationModelViewConfig} from './spec.ts';

let Core: typeof import('./view.tsx').AlgebraDependentEquationModelCore;
beforeAll(async () => {
    vi.stubGlobal('window', {});
    Core = (await import('./view.tsx')).AlgebraDependentEquationModelCore;
});
afterAll(() => vi.unstubAllGlobals());

function render(data: DependentEquationCovariationProblem, config: AlgebraDependentEquationModelViewConfig, isSolutionView: boolean): string {
    const payload: ViewRenderPayload<'algebra-dependent-equation-model'> = {viewId: 'algebra-dependent-equation-model', isSolutionView,
        seed: 126, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}};
    return renderToStaticMarkup(<Core payload={payload} config={config} />);
}

it('preserves the full question and solution markup of the existing Grade 6 model', () => {
    for (let seed = 0; seed < 10; seed++) {
        setSeed(seed);
        const {data} = new AlgebraCovariationGenerator().generate({relations: 'quantitative-origin'});
        for (const isSolutionView of [false, true]) {
            const legacy = renderToStaticMarkup(<AlgebraCovariationBody data={data} task="model" isSolutionView={isSolutionView} seed={126} />);
            expect(render(data, {presentation: 'quantitative-model'}, isSolutionView)).toBe(legacy);
        }
    }
});

it('asks for an unrevealed proportional equation and then explains the exact fixed-rate model and its units', () => {
    setSeed(12);
    const {data} = new DirectProportionRelationsGenerator().generate({relations: 'direct-proportion'});
    const config = {presentation: 'proportional-model'} as const;
    const question = render(data, config, false), solution = render(data, config, true);
    expect(question).toContain('Write a proportional equation');
    expect(question).toContain('Meaning of');
    expect(question).not.toContain('data-role="covariation-equation"');
    expect(question).not.toContain('data-role="covariation-role-answer"');
    expect(solution).toContain('data-role="covariation-equation"');
    expect(solution).toContain('data-role="covariation-role-answer"');
    expect(solution).toContain('The output starts at zero');
    expect(solution).toContain(data.input.unit.name);
    expect(solution).toContain(data.output.unit.name);
    expect(data.equation.right).toMatchObject({kind: 'binary', operation: 'multiplication'});
    const legacy = new AlgebraCovariationGenerator().generate({relations: 'quantitative-origin'});
    expect(() => render(legacy.data, config, false)).toThrow('direct proportion');
});
