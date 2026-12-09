import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {FunctionIntersectionsGenerator} from '../../../generators/algebra/function-intersections/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {FunctionIntersectionProblem} from '../../../types/problems.ts';
import {FunctionEqualityApproximationCore} from './function-equality-approximation/view.tsx';
import {FunctionIntersectionExplanationCore} from './function-intersection-explanation/view.tsx';

const generator = new FunctionIntersectionsGenerator();
function explain(data: FunctionIntersectionProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<FunctionIntersectionExplanationCore payload={{viewId: 'function-intersection-explanation', isSolutionView,
        seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
}
function approximate(data: FunctionIntersectionProblem, isSolutionView: boolean, representation: 'graph' | 'table' | 'successive') {
    return renderToStaticMarkup(<FunctionEqualityApproximationCore config={{representation}} payload={{viewId: 'function-equality-approximation',
        isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}}}/>);
}
describe('function equality leaves', () => {
    it.each(['approximation', 'correspondence'] as const)('projects every %s producer family into both tasks and all three representations', profile => {
        const families = new Set<string>();
        for (let seed = 0; families.size < 7 && seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            if (families.has(data.family)) continue;
            families.add(data.family);
            const question = explain(data, false), answer = explain(data, true);
            expect(question).not.toContain('data-role="common-point"');
            expect(answer.match(/data-role="common-point"/g)).toHaveLength(data.roots.length);
            expect(answer).toContain('If (a, b) lies on both graphs');
            expect(answer).toContain('the point (a, f(a)) is also (a, g(a))');
            for (const representation of ['graph', 'table', 'successive'] as const) {
                const q = approximate(data, false, representation), a = approximate(data, true, representation);
                expect(q.includes('Graph of f')).toBe(representation === 'graph');
                expect(q.includes('<table')).toBe(representation === 'table');
                expect(q).not.toContain('estimated-inputs');
                expect(a).toContain('estimated-inputs');
                for (const root of data.roots) expect(a).toContain(`x ≈ ${root.roundedX}`);
                if (data.family === 'rational') expect(a).toContain('sign change across the pole');
                if (data.family === 'touching-quadratic') expect(a).toContain('graphs touch there without crossing');
            }
        }
        expect(families.size).toBe(7);
    });
    it('rejects invalid roots, excluded reported inputs and missing representation', () => {
        const {data} = generator.generate({profile: 'correspondence'});
        const invalid = {...data, roots: [{...data.roots[0]!, roundedX: '100'}]};
        expect(() => explain(invalid, true)).toThrow('root evidence');
        expect(() => approximate({...data, domain: {...data.domain, excluded: [data.roots[0]!.point.x]}}, true, 'graph')).toThrow('root evidence');
        expect(() => approximate(data, false, undefined as never)).toThrow('successive approximation');
    });
});
