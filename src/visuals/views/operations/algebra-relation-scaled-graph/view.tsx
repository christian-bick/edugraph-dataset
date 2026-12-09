import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {PolynomialCoefficients} from '../../../../types/polynomial-operation-problems.ts';
import type {AlgebraicScalar} from '../../../../types/problems.ts';
import type {NonlinearGraphPoint} from '../../../../types/quadratic-rational-context-problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {growthQuantities} from '../growth-model-tasks.tsx';
import {Polynomial, PolynomialCard} from '../polynomial-operation-display.tsx';
import {AlgebraRelationScaledGraphViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'algebra-relation-scaled-graph'>;
type Data = Payload['problem']['data'];
type Point = Readonly<{x: number; y: number}>;
type Quantity = Readonly<{symbol: string; name: string; unit: string}>;
type GraphModel = Readonly<{
    input: Quantity;
    output: Quantity;
    numerator: PolynomialCoefficients;
    denominator: PolynomialCoefficients;
    discrete: boolean;
    points: readonly Point[];
    control?: Point;
    exponential?: Readonly<{initial: number; factor: number}>;
}>;

const decimal = (value: AlgebraicScalar) => value.numerator / value.denominator;
const point = (entry: NonlinearGraphPoint): Point => ({x: entry.x, y: decimal(entry.y)});
const meanings: Record<string, string> = {
    'item-count': 'Number of items', 'elapsed-time': 'Elapsed time', 'rental-duration': 'Rental duration',
    'production-time': 'Production time', 'distance-traveled': 'Distance traveled', 'rental-cost': 'Rental cost',
    'total-cost': 'Total cost', 'total-length': 'Total length'
};

function graphModel(data: Data): GraphModel {
    switch (data.kind) {
        case 'growth-model-law': {
            const {quantity, unit, time} = growthQuantities[data.context];
            const {initial, difference} = data.affine;
            return {input: {name: 'Elapsed time', unit: `${time}s`, symbol: 't'},
                output: {name: quantity, unit, symbol: 'A'}, discrete: false, points: data.points,
                numerator: [initial, difference], denominator: [1],
                exponential: data.family === 'exponential' ? data.exponential : undefined};
        }
        case 'signed-affine-quantity': {
            const {slope, intercept, points} = data.relation;
            return {input: {...data.input, symbol: 't'}, output: {...data.output, symbol: 'y'},
                numerator: [intercept, slope], denominator: [1], discrete: false, points};
        }
        case 'quadratic-rational-context': {
            const {input, output, domain, graph, rule} = data;
            return {input, output, ...rule.reduced, discrete: domain.kind === 'integer',
                points: graph.points.map(point), control: graph.control ? point(graph.control) : undefined};
        }
        case 'algebra-covariation': {
            const {input, output, domainImage} = data;
            const first = domainImage.atMinimumInput, last = domainImage.atMaximumInput;
            const minimum = decimal(first.input), maximum = decimal(last.input);
            const slope = (decimal(last.output) - decimal(first.output)) / (maximum - minimum);
            const intercept = decimal(first.output) - slope * minimum;
            const points = input.domain.kind === 'integer'
                ? Array.from({length: maximum - minimum + 1}, (_, i) => ({x: minimum + i, y: intercept + slope * (minimum + i)}))
                : [{x: minimum, y: decimal(first.output)}, {x: maximum, y: decimal(last.output)}];
            return {
                input: {symbol: input.symbol, name: meanings[input.meaning]!, unit: input.unit.name},
                output: {symbol: output.symbol, name: meanings[output.meaning]!, unit: output.unit.name},
                numerator: [intercept, slope], denominator: [1], discrete: input.domain.kind === 'integer', points
            };
        }
    }
}

function scale(values: readonly number[]) {
    const min = Math.min(0, ...values), max = Math.max(0, ...values);
    const ideal = Math.max(max - min, 1) / 6;
    const power = 10 ** Math.floor(Math.log10(ideal));
    const step = ([1, 2, 2.5, 5, 10].find(factor => factor * power >= ideal) ?? 10) * power;
    const from = Math.floor(min / step);
    const to = Math.max(from + 2, Math.ceil(max / step));
    const ticks = Array.from({length: to - from + 1}, (_, index) => Number(((from + index) * step).toPrecision(10)));
    return {ticks, step, low: from * step, high: to * step};
}

function ScaledPlot({model, answer}: {model: GraphModel; answer: boolean}) {
    const {points, control, input, output, discrete} = model;
    const horizontal = scale(points.map(p => p.x));
    const vertical = scale(points.map(p => p.y));
    const [left, right, top, bottom] = [62, 592, 16, 275];
    const x = (n: number) => left + (n - horizontal.low) / (horizontal.high - horizontal.low) * (right - left);
    const y = (n: number) => bottom - (n - vertical.low) / (vertical.high - vertical.low) * (bottom - top);
    const coordinate = (p: Point) => `${x(p.x)} ${y(p.y)}`;
    const first = points[0]!, last = points.at(-1)!;
    const path = model.exponential
        ? Array.from({length: 97}, (_, index) => {
            const t = first.x + (last.x - first.x) * index / 96;
            const height = model.exponential!.initial * model.exponential!.factor ** t;
            return `${index === 0 ? 'M' : 'L'} ${coordinate({x: t, y: height})}`;
        }).join(' ')
        : `M ${coordinate(first)} ${control ? `Q ${coordinate(control)}` : 'L'} ${coordinate(last)}`;

    return <svg viewBox="0 0 640 336" className="w-full" role="img"
        aria-label={answer ? 'One possible graph of the relation' : 'Unlabeled grid for your graph'}>
        {horizontal.ticks.map((n, i) => {
            const position = answer ? x(n) : left + i * (right - left) / (horizontal.ticks.length - 1);
            return <g key={n}>
                <line x1={position} x2={position} y1={top} y2={bottom} stroke={i === 0 || answer && n === 0 ? '#334155' : '#cbd5e1'} />
                {answer && <text x={position} y={bottom + 20} textAnchor="middle" fontSize="13">{n}</text>}
            </g>;
        })}
        {vertical.ticks.map((n, i) => {
            const position = answer ? y(n) : bottom - i * (bottom - top) / (vertical.ticks.length - 1);
            return <g key={n}>
                <line x1={left} x2={right} y1={position} y2={position} stroke={i === 0 || answer && n === 0 ? '#334155' : '#cbd5e1'} />
                {answer && <text x={left - 8} y={position + 4} textAnchor="end" fontSize="13">{n}</text>}
            </g>;
        })}
        {answer && <>
            <text x={(left + right) / 2} y={bottom + 46} textAnchor="middle" fontSize="15">{input.name} ({input.unit})</text>
            <text x="16" y={(top + bottom) / 2} transform={`rotate(-90 16 ${(top + bottom) / 2})`}
                textAnchor="middle" fontSize="15">{output.name} ({output.unit})</text>
            {!discrete && <path d={path} fill="none" stroke="#1d4ed8" strokeWidth="3" />}
            {(discrete ? points : [points[0]!, points.at(-1)!]).map(p =>
                <circle key={p.x} cx={x(p.x)} cy={y(p.y)} r="4" fill="#1d4ed8" />)}
        </>}
    </svg>;
}

function ScaledRelation({payload}: {payload: Payload}) {
    const model = graphModel(payload.problem.data);
    const {input, output, numerator, denominator, points, discrete, exponential} = model;
    const answer = payload.isSolutionView;
    return <PolynomialCard title="Graph the relationship">
        <p><i>{input.symbol}</i> measures {input.name.toLowerCase()} in {input.unit}.
            {' '}<i>{output.symbol}</i> measures {output.name.toLowerCase()} in {output.unit}.</p>
        <p><i>{output.symbol}</i> = {exponential
            ? <>{exponential.initial} · {exponential.factor}<sup><i>{input.symbol}</i></sup></>
            : denominator.length === 1
            ? <Polynomial values={numerator} symbol={input.symbol} />
            : <>(<Polynomial values={numerator} symbol={input.symbol} />)/(<Polynomial values={denominator} symbol={input.symbol} />)</>}</p>
        <p>{points[0]!.x} ≤ <i>{input.symbol}</i> ≤ {points.at(-1)!.x}
            {discrete ? ', with whole-number inputs.' : ', with real inputs.'}</p>
        <p>Label each axis with its quantity and unit. Choose a tick increment for each axis and plot all allowed pairs.</p>
        <ScaledPlot model={model} answer={answer} />
        {answer && <p>{discrete ? 'Plot only the allowed whole-number inputs.' : 'Draw the entire locus between the included endpoints.'}
            {' '}The horizontal increment is {scale(points.map(p => p.x)).step}, measured in {input.unit}.
            {' '}The vertical increment is {scale(points.map(p => p.y)).step}, measured in {output.unit}.</p>}
    </PolynomialCard>;
}

const View = withConfig(AlgebraRelationScaledGraphViewSchema, ScaledRelation);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
