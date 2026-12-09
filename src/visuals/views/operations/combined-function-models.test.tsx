import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {CombinedFunctionRulesGenerator} from '../../../generators/algebra/combined-function-rules/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {CombinedFunctionProblem} from '../../../types/problems.ts';
import {inputSet} from './combined-function-rendering.tsx';
import {FunctionArithmeticModelCore} from './function-arithmetic-model/view.tsx';
import {FunctionCompositionModelCore} from './function-composition-model/view.tsx';

const generator = new CombinedFunctionRulesGenerator();
function render(data: CombinedFunctionProblem, solved: boolean, task: 'pointwise' | 'composition') {
    const props = {isSolutionView: solved, seed: 1, targetLabels: [], problem: {type: 'arithmetic' as const, data, labels: []}};
    return task === 'pointwise' ? renderToStaticMarkup(<FunctionArithmeticModelCore payload={{...props, viewId: 'function-arithmetic-model'}}/>)
        : renderToStaticMarkup(<FunctionCompositionModelCore payload={{...props, viewId: 'function-composition-model'}}/>);
}
describe('function model leaves', () => {
    it.each(['arithmetic', 'composition'] as const)('accepts both tasks for the full %s producer, with distinct learner responses', profile => {
        const operations = new Set();
        let canceled = false;
        for (let seed = 0; seed < 65; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            operations.add(data.arithmetic.operation);
            const pq = render(data, false, 'pointwise'), pa = render(data, true, 'pointwise');
            const cq = render(data, false, 'composition'), ca = render(data, true, 'composition');
            expect(pq).toContain('same real setting');
            expect(cq).toContain('intermediate reading sent to stage f');
            expect(pq).not.toContain('pointwise-rule');
            expect(cq).not.toContain('composite-rule');
            expect(pa).toContain('pointwise-rule');
            expect(ca).toContain('composite-rule');
            expect(ca).toContain(inputSet(data.composition.outerPreimage));
            expect(ca).toContain(inputSet(data.composition.domain));
            expect(pa).toContain(inputSet(data.arithmetic.domain));
            if (data.arithmetic.simplified) {
                canceled = true;
                expect(pa).toContain('even after canceling the common factor');
            }
        }
        expect(operations.size).toBe(4);
        expect(canceled).toBe(true);
    });

    it('rejects an incorrect substitution or a pointwise rule with the wrong operation', () => {
        const {data} = generator.generate({profile: 'arithmetic'});
        expect(() => render({...data, composition: {...data.composition, rule: {kind: 'integer', value: 99}}}, true, 'composition')).toThrow('combination evidence');
        expect(() => render({...data, arithmetic: {...data.arithmetic, rule: {kind: 'input'}}}, false, 'pointwise')).toThrow('combination evidence');
        expect(inputSet({kind: 'empty'})).toBe('∅');
    });
});
