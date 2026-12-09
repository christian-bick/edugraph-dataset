import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTransformedFunctionProblem} from '../../../types/problem-guards/transformed-function.ts';
import type {TransformationTrace} from '../../../types/transformed-function-problems.ts';
import {TransformedFunctionGraphsGenerator} from './generator.ts';

const generator = new TransformedFunctionGraphsGenerator();
const admits = (t: TransformationTrace, x: number) => (t.closed[0] ? x >= t.domain[0] : x > t.domain[0])
    && (t.closed[1] ? x <= t.domain[1] : x < t.domain[1]);
describe('signed function graph transformations', () => {
    it('satisfies the written rule, transformed domain and unique signed recovery in every form', () => {
        const forms = new Set<string>(), shapes = new Set<string>();
        let reversedOpenEndpoint = false;
        for (let seed = 0; seed < 180; seed++) {
            setSeed(seed);
            const {data} = generator.generate({});
            expect(isTransformedFunctionProblem(data)).toBe(true);
            const {source, form} = data, p = source.vertex;
            shapes.add(data.shape);
            const base = (x: number) => p.y + data.coefficient * (data.shape === 'quadratic' ? (x - p.x) ** 2 : Math.abs(x - p.x));
            const [positive, negative] = data.investigation;
            expect(positive.k).toBeGreaterThan(0);
            expect(negative.k).toBeLessThan(0);
            expect(positive.k).not.toBe(-negative.k);
            for (const {k, trace} of [data.selected, ...data.investigation]) {
                forms.add(form + Math.sign(k));
                const arg = (x: number) => form === 'add-input' ? x + k : form === 'scale-input' ? k * x : x;
                for (const pt of trace.points) {
                    const h = base(arg(pt.x));
                    expect(pt.y).toBe(form === 'add-output' ? h + k : form === 'scale-output' ? k * h || 0 : h);
                }
                for (let x = -data.extent; x <= data.extent; x += 0.25) expect(admits(trace, x)).toBe(admits(source, arg(x)));
                const q = trace.vertex;
                const recovered = form === 'scale-input' ? p.x / q.x : form === 'add-input' ? p.x - q.x
                    : form === 'scale-output' ? q.y / p.y : q.y - p.y;
                expect(recovered).toBe(k);
                if (form === 'scale-input' && k < 0 && source.closed[0] !== source.closed[1]) {
                    expect(trace.closed).toEqual([source.closed[1], source.closed[0]]);
                    reversedOpenEndpoint = true;
                }
            }
        }
        expect(forms.size).toBe(8);
        expect(shapes).toEqual(new Set(['absolute', 'quadratic']));
        expect(reversedOpenEndpoint).toBe(true);
    });
    it('replays the same parameter settings, plots and endpoint conditions from the seed', () => {
        setSeed(84);
        const data = generator.generate({});
        setSeed(84);
        expect(generator.generate({})).toEqual(data);
    });
});
