import {isFunctionDerivativeGraphProblem, type GraphDifferentiationTask} from '../../../types/function-derivative-graph-problems.ts';
import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import type {FunctionDerivativeGraphProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {CoordinatePlot} from '../quantitative-display.tsx';
import {signedInteger} from './polynomial-operation-display.tsx';

export function requireDerivativeGraph(viewId: string, value: unknown, task: GraphDifferentiationTask): FunctionDerivativeGraphProblem {
    if (!isFunctionDerivativeGraphProblem(value) || value.task !== task) {
        throw new ViewValidationError(viewId, 'Expected a validated function graph and its slope evidence.');
    }
    return value;
}

export function DerivativeGraphPanel({data, quantity, reveal}: {
    data: FunctionDerivativeGraphProblem; quantity: 'function' | 'derivative'; reveal: boolean;
}) {
    const isDerivative = quantity === 'derivative';
    const name = isDerivative ? 'f′(x)' : 'f(x)';
    const evidence = isDerivative ? data.derivativeGraph : data.functionGraph;
    const exposed = reveal ? evidence : [];
    const anchored = !isDerivative && data.task === 'primitive' && data.anchored;
    const anchor = {x: 0, y: data.valueAtZero};
    const references = (reveal && (data.task === 'derivative' || isDerivative))
        ? data.references.map(point => ({x: point.input, y: isDerivative ? point.slope : point.functionValue}))
        : [];
    const marks = anchored ? [...references, anchor] : references;
    const open: FunctionPoint[] = reveal ? [evidence[0]!.start, evidence.at(-1)!.end] : [];
    if (reveal && isDerivative && data.slopeChange) open.push(data.derivativeGraph[0].end, data.derivativeGraph[1].start);
    return <figure className="space-y-1">
        <figcaption className="font-semibold">{name}</figcaption>
        <CoordinatePlot xLabel="Input x" yLabel={name}
            scalePoints={evidence.flatMap(segment => [segment.start, segment.end, ...(segment.control ? [segment.control] : [])])}
            segments={exposed} markedEndpoints={marks}
            annotations={({x, y}) => <>
                {open.map(point => <circle key={`${point.x}:${point.y}`} cx={x(point.x)} cy={y(point.y)} r="4.5"
                    stroke="#1e40af" strokeWidth="2" fill="#fff" data-role="open-endpoint" data-input={point.x} />)}
                {anchored && <text x={x(anchor.x) + 8} y={y(anchor.y) - 7} fontSize="12" fill="#7c2d12">
                    (0, {signedInteger(anchor.y)})
                </text>}
            </>} />
    </figure>;
}

export function SlopeReferences({data}: {data: FunctionDerivativeGraphProblem}) {
    return <table className="w-full max-w-[500px] border-collapse text-center text-base tabular-nums">
        <thead className="border-b border-slate-400">
            <tr><th scope="col" className="px-2 py-1 text-left">Input x</th>
                {data.references.map(({input}) => <th scope="col" className="px-2" key={input}>{signedInteger(input)}</th>)}</tr>
        </thead>
        <tbody>
            <tr><th scope="row" className="px-2 py-1 text-left">Tangent slope</th>
                {data.references.map(({input, slope}) => <td className="px-2" key={input}>{signedInteger(slope)}</td>)}</tr>
        </tbody>
    </table>;
}
