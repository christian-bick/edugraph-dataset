import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {TransformedFunctionGraphsGenerator} from '../../../generators/algebra/transformed-function-graphs/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {TransformedFunctionProblem} from '../../../types/problems.ts';
import {FunctionTransformCaseInvestigationCore} from './function-transform-case-investigation/view.tsx';
import {FunctionTransformationEffectCore} from './function-transformation-effect/view.tsx';
import {FunctionTransformationParameterCore} from './function-transformation-parameter/view.tsx';
import {changedRule, domain, point} from './transformed-function-rendering.tsx';

const generator = new TransformedFunctionGraphsGenerator();
function render(data: TransformedFunctionProblem, isSolutionView: boolean, mode: 'effect' | 'parameter' | 'tool') {
    const props = {isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic' as const, data, labels: []}};
    if (mode === 'effect') return renderToStaticMarkup(<FunctionTransformationEffectCore payload={{...props, viewId: 'function-transformation-effect'}}/>);
    if (mode === 'parameter') return renderToStaticMarkup(<FunctionTransformationParameterCore payload={{...props, viewId: 'function-transformation-parameter'}}/>);
    return renderToStaticMarkup(<FunctionTransformCaseInvestigationCore payload={{...props, viewId: 'function-transform-case-investigation'}}/>);
}
describe('graphs, signed parameter recovery and tool investigations', () => {
    it('projects every form and sign into all three distinct question and solution tasks', () => {
        const seen = new Set<string>();
        for (let seed = 0; seed < 150 && seen.size < 8; seed++) {
            setSeed(seed);
            const {data} = generator.generate({});
            const key = data.form + Math.sign(data.selected.k);
            if (seen.has(key)) continue;
            seen.add(key);
            const effect = render(data, false, 'effect'), interpreted = render(data, true, 'effect');
            expect(effect.match(/data-role="graph-trace"/g)).toHaveLength(1);
            expect(interpreted.match(/data-role="graph-trace"/g)).toHaveLength(2);
            expect(effect).toContain(changedRule(data.form, data.selected.k));
            expect(interpreted).toContain(domain(data.selected.trace));
            const unknown = render(data, false, 'parameter'), recovered = render(data, true, 'parameter');
            expect(unknown.match(/data-role="graph-trace"/g)).toHaveLength(2);
            expect(unknown).toContain(changedRule(data.form));
            expect(unknown).not.toContain('recovered-parameter');
            expect(recovered).toContain(point(data.selected.trace.vertex));
            expect(recovered).toContain('recovered-parameter');
            const sheet = render(data, false, 'tool'), plotted = render(data, true, 'tool');
            expect(sheet).toContain('create a slider');
            expect(sheet).toContain('Record your plotted cases');
            expect(sheet).not.toContain('recorded-run');
            expect(plotted.match(/data-role="graph-trace"/g)).toHaveLength(3);
            expect(plotted.match(/data-role="recorded-run"/g)).toHaveLength(2);
            for (const run of data.investigation) {
                expect(plotted).toContain(changedRule(data.form, run.k));
                expect(plotted).toContain(point(run.trace.vertex));
            }
        }
        expect(seen.size).toBe(8);
    });
    it('rejects a mislabeled parameter, a corrupted transformed domain or two same-sign investigation cases', () => {
        const {data} = generator.generate({});
        expect(() => render({...data, selected: {...data.selected, k: -data.selected.k}}, false, 'parameter')).toThrow('signed cases');
        expect(() => render({...data, selected: {...data.selected, trace: {...data.selected.trace, domain: [0, 0]}}}, false, 'effect')).toThrow('signed cases');
        expect(() => render({...data, investigation: [data.investigation[0], data.investigation[0]]}, true, 'tool')).toThrow('signed cases');
    });
});
