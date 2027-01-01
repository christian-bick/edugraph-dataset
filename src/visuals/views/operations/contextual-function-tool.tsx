import type {ContextualFunctionWorkspaceProblem, UnshiftedSineModelProblem} from '../../../types/contextual-function-workspace.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type PlotWindow = Readonly<{minX: number; maxX: number; minY: number; maxY: number}>;
type Workspace = Readonly<{
    title: string; story: string; task: string; rule: string; unit: string; inputUnit: string;
    discrete: boolean; traceInput: number; peakInput?: number; window: PlotWindow; evaluate: Evaluate;
}>;
type Evaluate = (x: number) => number;

const shorter = (value: number): number => Number(value.toFixed(2));
const roundedBound = (value: number) => Math.ceil((value + 1) / 5) * 5;

export function contextWorkspace(data: ContextualFunctionWorkspaceProblem): Workspace {
    const {family, coefficient, other, maxInput, requestedInput} = data;
    const common = {traceInput: requestedInput};
    if (family === 'linear') return {...common,
        title: 'Graph a taxi fare',
        story: `A taxi charges €${other} for pickup and €${coefficient} per kilometre. The model applies to trips from 0 to ${maxInput} km.`,
        task: `Read the fare for a ${requestedInput} km trip and interpret it in euros.`,
        rule: `${coefficient}*x+${other}`, unit: '€', inputUnit: 'km', discrete: false,
        evaluate: x => coefficient * x + other,
        window: {minX: 0, maxX: maxInput, minY: 0, maxY: roundedBound(coefficient * maxInput + other)}
    };
    if (family === 'quadratic') return {...common,
        title: 'Graph the area of a display',
        story: `A display consists of ${coefficient} equal square panels plus a fixed section of ${other} m². Each panel can have side length between 0 and ${maxInput} m.`,
        task: `Predict the total area when each square has side length ${requestedInput} m.`,
        rule: `${coefficient}*x^2+${other}`, unit: 'm²', inputUnit: 'm', discrete: false,
        evaluate: x => coefficient * x ** 2 + other,
        window: {minX: 0, maxX: maxInput, minY: 0, maxY: roundedBound(coefficient * maxInput ** 2 + other)}
    };
    return {...common,
        title: 'Graph the growing number of colonies',
        story: `There are ${coefficient} colonies at day 0. Each day the total is multiplied by ${other}. The observation covers days 0 through ${maxInput}.`,
        task: `Predict the number of colonies at the end of day ${requestedInput}.`,
        rule: `${coefficient}*${other}^x`, unit: 'colonies', inputUnit: 'days', discrete: true,
        evaluate: x => coefficient * other ** x,
        window: {minX: 0, maxX: maxInput, minY: 0, maxY: roundedBound(coefficient * other ** maxInput)}
    };
}

export function sineWorkspace(data: UnshiftedSineModelProblem): Workspace {
    const {amplitude, period, phase} = data;
    const traceInput = period * (phase === 'returning' ? 1.5 : .75);
    return {
        title: 'Model motion with an unshifted sine curve',
        story: `A marker starts at equilibrium and initially moves upward. Its peak displacement is ${amplitude} cm, and it completes a cycle every ${period} seconds.`,
        task: `Use a window from 0 to ${2 * period} seconds. Check the first peak at ${period / 4} s and interpret the displacement at ${traceInput} s.`,
        rule: `${amplitude}*sin(2*pi*x/${period})`, unit: 'cm', inputUnit: 's', discrete: false,
        traceInput, peakInput: period / 4,
        evaluate: x => amplitude * Math.sin(2 * Math.PI * x / period),
        window: {minX: 0, maxX: period * 2, minY: -amplitude - 1, maxY: amplitude + 1}
    };
}

function FunctionGraph({window, evaluate, trace, discrete, inputUnit, unit}: {
    window: PlotWindow; evaluate?: Evaluate; trace: number; discrete: boolean; inputUnit: string; unit: string;
}) {
    const x = (n: number) => 48 + (n - window.minX) * 306 / (window.maxX - window.minX);
    const y = (n: number) => 169 - (n - window.minY) * 146 / (window.maxY - window.minY);
    const point = (index: number) => window.minX + index * (window.maxX - window.minX) / 80;
    const discreteStart = Math.ceil(window.minX);
    const inputs = discrete ? Array.from({length: Math.floor(window.maxX) - discreteStart + 1}, (_, index) => discreteStart + index)
        : Array.from({length: 81}, (_, index) => point(index));
    const visible = (n: number) => Number.isFinite(n) && n >= window.minY && n <= window.maxY;
    const path = evaluate && inputs.map((input, index) => {
        const output = evaluate(input);
        if (!visible(output)) return '';
        const command = index > 0 && visible(evaluate(inputs[index - 1]!)) ? 'L' : 'M';
        return `${command}${x(input)} ${y(output)}`;
    }).join(' ');
    const traceY = evaluate?.(trace);
    const axisY = window.minY <= 0 && window.maxY >= 0 ? y(0) : 169;
    return <svg viewBox="0 0 372 215" className="block h-auto w-full rounded-md border border-slate-300 bg-white"
        role="img" aria-label={evaluate ? 'Function graph in the chosen window' : 'Coordinate grid for the function graph'}>
        {Array.from({length: 5}, (_, index) => {
            const input = window.minX + (window.maxX - window.minX) * index / 4;
            const output = window.minY + (window.maxY - window.minY) * index / 4;
            return <g key={index} fill="#334155" fontSize="10">
                <path d={`M${x(input)} 23V169 M48 ${y(output)}H354`} stroke="#e2e8f0" />
                <text x={x(input)} y="185" textAnchor="middle">{shorter(input)}</text>
                {evaluate && <text x="41" y={y(output) + 4} textAnchor="end">{shorter(output)}</text>}
            </g>;
        })}
        <path d={`M48 23V169 M48 ${axisY}H354`} fill="none" stroke="#334155" strokeWidth="1.5" />
        <text x="202" y="203" textAnchor="middle" fill="#334155" fontSize="12">Input ({inputUnit})</text>
        <text x="48" y="15" fill="#334155" fontSize="12">Output ({unit})</text>
        {evaluate && (discrete ? inputs.map(input => visible(evaluate(input)) && <circle key={input} cx={x(input)} cy={y(evaluate(input))} r="3" fill="#1e40af" />)
            : <path d={path} fill="none" stroke="#1e40af" strokeWidth="2.4" />)}
        {traceY !== undefined && visible(traceY) && <g data-role="trace-point">
            <path d={`M${x(trace)} ${axisY}V${y(traceY)}H48`} stroke="#047857" strokeDasharray="4 3" fill="none" />
            <circle cx={x(trace)} cy={y(traceY)} r="4.5" fill="#047857" />
        </g>}
    </svg>;
}

const labels = {minX: 'Input min', maxX: 'Input max', minY: 'Output min', maxY: 'Output max'} as const;
const windowFields = ['minX', 'maxX', 'minY', 'maxY'] as const;
const fieldClass = 'min-h-8 rounded border border-slate-400 bg-white px-1.5 py-1 font-mono';

function FunctionSettings({workspace, answer}: {workspace: Workspace; answer: boolean}) {
    return <dl className="space-y-2">
        <div>
            <dt className="font-semibold">Function rule</dt>
            <dd className={fieldClass}>{answer ? workspace.rule : '—'}</dd>
        </div>
        {workspace.peakInput !== undefined && <div className="flex gap-2">
            <dt className="font-semibold">Angle mode</dt><dd>Radians</dd>
        </div>}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {windowFields.map(field => <div key={field}>
                <dt className="font-semibold">{labels[field]}</dt>
                <dd className={fieldClass}>{answer ? workspace.window[field] : '—'}</dd>
            </div>)}
            <div>
                <dt className="font-semibold">Trace input</dt>
                <dd className={fieldClass}>{answer ? workspace.traceInput : '—'}</dd>
            </div>
        </div>
    </dl>;
}

export function ContextualFunctionTool({workspace, answer}: {workspace: Workspace; answer: boolean}) {
    const {traceInput, peakInput, unit, inputUnit, window, evaluate} = workspace;
    const value = shorter(evaluate(traceInput));
    const gridWindow = answer ? window : {...window, minY: peakInput === undefined ? 0 : -1, maxY: 1};
    return <ExerciseCard title={workspace.title}>
        <p>{workspace.story}</p>
        <p>Write a rule using <i>x</i>, choose a graph window that fits the domain, and use the trace. {workspace.task}</p>
        <section className="space-y-2 rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm" aria-label="Graphing tool">
            <FunctionSettings workspace={workspace} answer={answer} />
            <FunctionGraph window={gridWindow} evaluate={answer ? evaluate : undefined} trace={traceInput}
                discrete={workspace.discrete} inputUnit={inputUnit} unit={unit} />
        </section>
        {answer && <WorkedAnswer>
                {peakInput !== undefined && <p>At the first peak, {peakInput} s, the sine argument is π/2 and the displacement is {shorter(evaluate(peakInput))} cm.
                    The displayed interval contains two cycles.</p>}
                <p>At {traceInput} {inputUnit}, the predicted output is {value} {unit}.
                    {peakInput !== undefined && (value < 0 ? ' A negative displacement places the marker below equilibrium.'
                        : value === 0 ? ' The marker is at equilibrium.' : ' A positive displacement places the marker above equilibrium.')}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
