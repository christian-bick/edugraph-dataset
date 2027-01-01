import {useState} from 'react';
import type {PolynomialSide} from '../../../types/equation-method-problems.ts';
import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {evaluatePolynomialSide, quadraticIntersectionSides,
    type ExactQuadraticIntersectionProblem} from '../../../types/problem-guards/quadratic-function-intersections.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {parsePolynomialInput, polynomialInputText, polynomialText} from './equation-polynomial-input.ts';
import {equationNumber as number} from './linear-equation-method-rendering.tsx';
import {PolynomialEquationPremise, QuadraticSubstitution} from './quadratic-equation-method-rendering.tsx';

type GraphWindow = Readonly<{xMin: number; xMax: number; yMin: number; yMax: number}>;
type PlottedRoots = readonly Readonly<{point: FunctionPoint; manner: 'crossing' | 'touching'}>[];
type VisiblePlots = Readonly<{curves: readonly [readonly FunctionPoint[], readonly FunctionPoint[]]; roots: PlottedRoots}>;
type PlotInput = Readonly<{sides: readonly [PolynomialSide, PolynomialSide]; window: GraphWindow}>;
const field = 'rounded border border-indigo-400 px-1.5 py-1 font-mono text-sm';
const button = 'rounded border border-indigo-400 bg-white px-2 py-1 text-sm text-indigo-900 disabled:opacity-40';
const defaultWindow = (extent: number): GraphWindow => ({xMin: -extent, xMax: extent, yMin: -extent, yMax: extent});
const windowFields = [['xMin', 'x min'], ['xMax', 'x max'], ['yMin', 'y min'], ['yMax', 'y max']] as const;

const format = (value: number) => number(Number(value.toFixed(5)));
const inside = ({x, y}: FunctionPoint, win: GraphWindow) => win.xMin <= x && x <= win.xMax && win.yMin <= y && y <= win.yMax;

function enteredPlotRoots([f, g]: PlotInput['sides']): PlottedRoots {
    const a = f.square - g.square, b = f.slope - g.slope, c = f.intercept - g.intercept;
    const discriminant = b ** 2 - 4 * a * c;
    if (discriminant < 0) return [];
    const direction = Math.sign(a), offset = direction * Math.sqrt(discriminant);
    const xs = discriminant === 0 ? [-b / (2 * a)] : [(-b - offset) / (2 * a), (-b + offset) / (2 * a)];
    return xs.map(x => ({point: {x, y: evaluatePolynomialSide(f, x)}, manner: discriminant === 0 ? 'touching' : 'crossing'}));
}

function plotCurves({sides: [f, g], window}: PlotInput): VisiblePlots['curves'] {
    const point = (side: PolynomialSide, x: number) => ({x, y: evaluatePolynomialSide(side, x)});
    return [
        Array.from({length: 321}, (_, i) => point(f, window.xMin + i * (window.xMax - window.xMin) / 320)),
        [point(g, window.xMin), point(g, window.xMax)]
    ];
}

function ticks(lo: number, hi: number, step: number) {
    const first = Math.ceil(lo / step), last = Math.floor(hi / step);
    return Array.from({length: Math.max(0, last - first + 1)}, (_, i) => (first + i) * step);
}

function QuadraticPlot({window, visible}: {window: GraphWindow; visible?: VisiblePlots}) {
    const {xMin, xMax, yMin, yMax} = window;
    const left = 51, top = 16, right = 514, bottom = 300;
    const xSpan = xMax - xMin, ySpan = yMax - yMin;
    const x = (n: number) => left + (n - xMin) / xSpan * (right - left);
    const y = (n: number) => bottom - (n - yMin) / ySpan * (bottom - top);
    const xTicks = ticks(xMin, xMax, Math.max(1, Math.ceil(xSpan / 20)));
    const yTicks = ticks(yMin, yMax, Math.max(1, Math.ceil(ySpan / 16)));
    const xAxisVisible = yMin <= 0 && yMax >= 0;
    const yAxisVisible = xMin <= 0 && xMax >= 0;
    const markHalf = xSpan <= 20 && ySpan <= 20;

    return <figure data-role="quadratic-equation-plot">
        <svg viewBox="0 0 555 345" className="mx-auto block w-full max-w-[500px] rounded-lg border border-slate-200 bg-white"
            role="img" aria-label="Cartesian plot of the quadratic equation sides">
            {markHalf && <g stroke="#cbd5e1" strokeDasharray="1 3">
                {ticks(xMin, xMax, 0.5).filter(i => !Number.isInteger(i)).map(i =>
                    <line key={i} x1={x(i)} x2={x(i)} y1={top} y2={bottom} />)}
                {ticks(yMin, yMax, 0.5).filter(i => !Number.isInteger(i)).map(i =>
                    <line key={i} x1={left} x2={right} y1={y(i)} y2={y(i)} />)}
            </g>}
            {xTicks.map(t => <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={top} y2={bottom} stroke="#e2e8f0" />
                <text x={x(t)} y={bottom + 17} textAnchor="middle" fill="#334155" fontSize="12">{number(t)}</text>
            </g>)}
            {yTicks.map(t => <g key={t}>
                <line x1={left} x2={right} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
                <text x={left - 7} y={y(t) + 4} textAnchor="end" fill="#334155" fontSize="12">{number(t)}</text>
            </g>)}
            <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke="#94a3b8" />
            {xAxisVisible && <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="#334155" strokeWidth="1.5" />}
            {yAxisVisible && <line x1={x(0)} x2={x(0)} y1={top} y2={bottom} stroke="#334155" strokeWidth="1.5" />}
            <text x={right + 10} y={xAxisVisible ? y(0) + 4 : bottom + 17} fill="#0f172a" fontSize="14" fontWeight="600">x</text>
            <text x={yAxisVisible ? x(0) + 8 : left} y={top - 4} fill="#0f172a" fontSize="14" fontWeight="600">y</text>
            {visible && <>
                <defs><clipPath id="quadratic-equation-window">
                    <rect x={left} y={top} width={right - left} height={bottom - top} />
                </clipPath></defs>
                <g clipPath="url(#quadratic-equation-window)">
                    {visible.curves.map((curve, i) => <polyline key={i} aria-label={i === 0 ? 'Parabola' : 'Line'} data-role="quadratic-plot-curve"
                        fill="none" stroke={i === 0 ? '#1e40af' : '#9d174d'} strokeWidth="2.7" strokeDasharray={i === 1 ? '7 3' : undefined}
                        points={curve.map(point => `${x(point.x).toFixed(2)},${y(point.y).toFixed(2)}`).join(' ')} />)}
                    {visible.roots.filter(({point}) => inside(point, window)).map(({point, manner}) => <g key={point.x} data-role="quadratic-intersection" data-manner={manner}>
                        <line x1={x(point.x)} y1={y(point.y)} x2={x(point.x)} y2={xAxisVisible ? y(0) : bottom} stroke="#065f46" strokeDasharray="3 3" />
                        <circle cx={x(point.x)} cy={y(point.y)} r="4.3" fill="#065f46" stroke="white" strokeWidth="1.6" />
                    </g>)}
                </g>
            </>}
        </svg>
        <figcaption className="text-center text-sm text-slate-700">
            {markHalf && 'Dotted lines mark half units. '}{visible && 'Solid blue is the parabola. Dashed red is the line.'}
        </figcaption>
    </figure>;
}

function QuadraticGraphTool({data, solved}: {data: ExactQuadraticIntersectionProblem; solved: boolean}) {
    const sides = quadraticIntersectionSides(data);
    const initial = defaultWindow(data.extent);
    const [formulaF, setFormulaF] = useState(() => solved ? polynomialInputText(sides[0], 'x') : '');
    const [formulaG, setFormulaG] = useState(() => solved ? polynomialInputText(sides[1], 'x') : '');
    const [inputWindow, setInputWindow] = useState(() => ({
        xMin: String(initial.xMin), xMax: String(initial.xMax), yMin: String(initial.yMin), yMax: String(initial.yMax)
    }));
    const [plotted, setPlotted] = useState<PlotInput | undefined>(() => solved ? {sides, window: initial} : undefined);
    const [visible, setVisible] = useState<VisiblePlots | undefined>(() => solved ? {curves: [data.curves.f[0]!, data.curves.g[0]!], roots: data.roots} : undefined);
    const [shown, setShown] = useState(solved);
    const [message, setMessage] = useState('');

    function plot() {
        const f = parsePolynomialInput(formulaF, 'x'), g = parsePolynomialInput(formulaG, 'x');
        const window = {xMin: Number(inputWindow.xMin), xMax: Number(inputWindow.xMax), yMin: Number(inputWindow.yMin), yMax: Number(inputWindow.yMax)};
        if (!f || !g || f.square === 0 || g.square !== 0) {
            setMessage('Enter a parabola and a line in expanded form.');
            return;
        }
        if (windowFields.some(([key]) => !inputWindow[key].trim() || !Number.isFinite(window[key]) || Math.abs(window[key]) > 50)
            || window.xMax - window.xMin < 2 || window.yMax - window.yMin < 2) {
            setMessage('Enter increasing limits at least two units apart on each axis.');
            return;
        }
        const updated = {sides: [f, g] as const, window};
        setPlotted(updated);
        setVisible({curves: plotCurves(updated), roots: []});
        setShown(false);
        setMessage('');
    }

    function findIntersections() {
        if (!plotted || !visible) return;
        setVisible({...visible, roots: enteredPlotRoots(plotted.sides).filter(({point}) => inside(point, plotted.window))});
        setShown(true);
    }

    return <section data-role="quadratic-graphing-tool" className="space-y-2 rounded-lg border border-slate-300 p-2">
        <div className="grid gap-2 sm:grid-cols-2">
            <label className="grid grid-cols-[auto_1fr] items-center gap-2 text-sm">Parabola <input aria-label="Parabola rule"
                className={field} placeholder="Rule using x" value={formulaF} onChange={event => setFormulaF(event.target.value)} /></label>
            <label className="grid grid-cols-[auto_1fr] items-center gap-2 text-sm">Line <input aria-label="Line rule"
                className={field} placeholder="Rule using x" value={formulaG} onChange={event => setFormulaG(event.target.value)} /></label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
            {windowFields.map(([key, label]) => <label className="flex items-center gap-1 text-sm" key={key}>{label}
                <input type="number" step="any" className={`${field} w-16`} value={inputWindow[key]}
                    onChange={event => setInputWindow({...inputWindow, [key]: event.target.value})} />
            </label>)}
            <button type="button" className={button} onClick={plot}>Plot rules</button>
            <button type="button" className={button} disabled={!plotted} onClick={findIntersections}>Find intersections</button>
        </div>
        {message && <p className="text-sm" role="status">{message}</p>}
        <QuadraticPlot window={plotted?.window ?? initial} visible={visible} />
        <p className={shown ? 'rounded border border-emerald-300 bg-emerald-50 p-2 text-sm'
            : 'rounded border border-slate-200 bg-slate-50 p-2 text-sm'} data-role="quadratic-plot-output" aria-live="polite">
            <strong>Intersections in this window</strong>{' '}
            {!shown ? '—' : visible?.roots.length
                ? visible.roots.map(({point, manner}) => `(${format(point.x)}, ${format(point.y)})${manner === 'touching' ? ' (tangent)' : ''}`).join(', ')
                : 'None'}
        </p>
    </section>;
}

export function QuadraticEquationIntersections({data, digital, solved}: {
    data: ExactQuadraticIntersectionProblem; digital: boolean; solved: boolean;
}) {
    const sides = quadraticIntersectionSides(data);
    return <ExerciseCard title={digital ? 'Solve the quadratic with a graphing tool' : 'Graph both sides of the quadratic equation'}>
        <PolynomialEquationPremise sides={sides} />
        <p>{digital
            ? 'Enter the expanded rules, using x^2 for the square. Plot them and find all the intersections in the window.'
            : 'Graph the left side as a parabola and the right side as a line. Mark every common point, including a possible tangency.'}
            {' '}Give the input values that solve the equation and check each in both sides.</p>
        {digital ? <QuadraticGraphTool data={data} solved={solved} /> : <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg border border-slate-300 p-2 text-sm">
                <dt>Parabola rule</dt><dd className="border-b border-slate-300">{solved && `y = ${polynomialText(sides[0])}`}</dd>
                <dt>Line rule</dt><dd className="border-b border-slate-300">{solved && `y = ${polynomialText(sides[1])}`}</dd>
                <dt>Intersection coordinates</dt><dd className="border-b border-slate-300">
                    {solved && data.roots.map(({point}) => `(${number(point.x)}, ${number(point.y)})`).join(', ')}</dd>
            </dl>
            <QuadraticPlot window={defaultWindow(data.extent)}
                visible={solved ? {curves: [data.curves.f[0]!, data.curves.g[0]!], roots: data.roots} : undefined} />
        </>}
        {solved && <WorkedAnswer>
            <p>{data.roots.length === 1 ? 'The line is tangent to the parabola at' : 'The curves cross at'}{' '}
                {data.roots.map(({point}) => `(${number(point.x)}, ${number(point.y)})`).join(' and ')}.
                {data.roots.length === 1 ? ' The single intersection gives one solution.' : ' The two intersections give two solutions.'}</p>
            {data.roots.map(({point}) => <QuadraticSubstitution sides={sides} x={point.x} y={point.y} key={point.x} />)}
        </WorkedAnswer>}
    </ExerciseCard>;
}
