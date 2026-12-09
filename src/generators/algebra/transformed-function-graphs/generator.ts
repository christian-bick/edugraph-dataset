import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {pointMap} from '../../../types/problem-guards/transformed-function.ts';
import type {TransformedFunctionProblem} from '../../../types/problems.ts';
import type {FunctionChange, FunctionChangeCase, TransformationTrace} from '../../../types/transformed-function-problems.ts';
import {TransformedFunctionGraphsGeneratorSchema, type TransformedFunctionGraphsGeneratorConfig as Config} from './spec.ts';

const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
function transform(source: TransformationTrace, form: FunctionChange, k: number): FunctionChangeCase {
    const map = pointMap(form, k);
    const image = (p: FunctionPoint) => ({x: p.x * map.xScale + map.xShift, y: p.y * map.yScale + map.yShift});
    const points = source.points.map(image);
    if (map.xScale < 0) points.reverse();
    return {k, coordinateMap: map, trace: {points, vertex: image(source.vertex), domain: [points[0]!.x, points.at(-1)!.x],
        closed: map.xScale < 0 ? [source.closed[1], source.closed[0]] : source.closed}};
}
export class TransformedFunctionGraphsGenerator implements ProblemGenerator<TransformedFunctionProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = TransformedFunctionGraphsGeneratorSchema;
    generate(config: Config): ProblemStub<TransformedFunctionProblem> {
        validateConfigFields('transformed-function-graphs', config, []);
        const shape = choose(['absolute', 'quadratic'] as const);
        const coefficient = choose([-1, 1]) * (shape === 'quadratic' ? 0.5 : 1);
        // Nonzero vertex coordinates determine signed scale factors uniquely in either axis.
        const vertex = {x: choose([-2, -1, 1, 2]), y: choose([-2, -1, 1, 2])};
        const left = vertex.x - choose([1, 2]), right = left + 3;
        const points = Array.from({length: 49}, (_, i) => {
            const x = left + i / 16, d = x - vertex.x;
            return {x, y: vertex.y + coefficient * (shape === 'absolute' ? Math.abs(d) : d ** 2)};
        });
        const source: TransformationTrace = {points, vertex, domain: [left, right], closed: [choose([true, false]), choose([true, false])]};
        const form = choose(['add-output', 'scale-output', 'scale-input', 'add-input'] as const);
        const shifts = form === 'add-input' || form === 'add-output';
        const k = choose(shifts ? [-2, -1, -0.5, 0.5, 1, 2] : [-2, -1, -0.5, 0.5, 2]);
        const selected = transform(source, form, k);
        const positive = choose(shifts ? [1, 2] : [0.5, 2]);
        const negative = shifts ? -(3 - positive) : -1 / positive;
        const investigation = [transform(source, form, positive), transform(source, form, negative)] as const;
        const maximum = Math.max(...[source, selected.trace, ...investigation.map(c => c.trace)].flatMap(t =>
            t.points.map(p => Math.max(Math.abs(p.x), Math.abs(p.y)))));
        return {data: {kind: 'transformed-function-graphs', shape, coefficient, form, source, selected, investigation,
            extent: Math.max(4, Math.ceil(maximum) + 1)}};
    }
}
