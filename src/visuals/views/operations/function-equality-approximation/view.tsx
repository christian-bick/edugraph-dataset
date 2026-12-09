import {createRoot} from 'react-dom/client';
import type {FunctionComparison} from '../../../../types/function-intersection-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {FunctionIntersectionProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {decimal, Exhaustion, FunctionPremises, FunctionTable, IntersectionGraph, validateFunctionPair} from '../function-intersection-rendering.tsx';
import {FunctionEqualityApproximationViewSchema, type FunctionEqualityApproximationViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-equality-approximation';
type Representation = NonNullable<Config['representation']>;

function Refinement({data, representation}: {data: FunctionIntersectionProblem; representation: Representation}) {
    if (representation === 'graph') return <p>Read the x-coordinate of each marked intersection using the horizontal scale.
        Each dashed vertical guide projects a common height onto the x-axis.</p>;
    if (representation === 'table') {
        const rows: FunctionComparison[] = data.roots.flatMap(root => {
            const [a, b] = root.refinements.at(-1)!;
            if (root.manner === 'touching') return [a, {x: root.point.x, f: root.point.y, g: root.point.y}, b];
            return a.x === b.x ? [a] : [a, b];
        });
        return <><FunctionTable rows={rows} fine/>
            <p>{data.family === 'touching-quadratic' ? 'The outputs agree at the middle input while the square is positive on either side.'
                : 'The adjacent inputs on each continuous branch either give equal outputs or bracket a change in which output is larger.'}</p></>;
    }
    return <><p>{data.family === 'touching-quadratic'
        ? 'Narrow the interval around the vertex and compare the functions at its center.'
        : 'Bisect each interval on its own continuous branch. Keep the half where the output difference changes sign, or keep an exact zero.'}</p>
        <ul className="space-y-1 font-mono text-base">{data.roots.map(root => <li key={root.point.x}>{root.refinements.map(([a, b]) =>
            a.x === b.x ? `{${decimal(a.x, 8)}}` : `[${decimal(a.x, 8)}, ${decimal(b.x, 8)}]`).join(' → ')}</li>)}</ul>
    </>;
}

export function FunctionEqualityApproximationCore({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) {
    const {data} = payload.problem;
    validateFunctionPair(id, data);
    const {representation} = config;
    if (representation !== 'graph' && representation !== 'table' && representation !== 'successive') {
        throw new ViewValidationError(id, 'Choose a graph, table, or successive approximation.');
    }
    return <ExerciseCard title="Approximate every solution of f(x) = g(x)">
        <FunctionPremises data={data}/>
        <p>Report every solution in the common domain to the nearest tenth. {representation === 'graph'
            ? 'Use the graph and its x-scale.' : representation === 'table'
                ? 'Use the table and evaluate nearby inputs to refine each estimate.' : 'Use successive approximations to narrow the possible inputs.'}</p>
        {representation === 'graph' && <IntersectionGraph data={data} solved={payload.isSolutionView}/>}
        {representation === 'table' && <FunctionTable rows={data.table}/>}
        {payload.isSolutionView && <WorkedAnswer>
            <Refinement data={data} representation={representation}/>
            <p className="font-semibold" data-role="estimated-inputs">{data.roots.map(root => `x ≈ ${root.roundedX}`).join(' and ')}</p>
            <Exhaustion data={data}/>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionEqualityApproximation = withConfig(FunctionEqualityApproximationViewSchema, FunctionEqualityApproximationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionEqualityApproximation payload={payload}/>);
};
