import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalProblemCalculationProblem} from '../../../../types/problem-guards/rational-problem-calculation.ts';
import type {ExactNumericLiteral, RationalProblemCalculationProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {rationalCalculationValueText as numeral} from '../rational-calculation-display.ts';
import {RationalToolChoiceViewSchema, type RationalToolChoiceViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-tool-choice';
type ToolData = Extract<RationalProblemCalculationProblem, {profile: 'tool'}>;
const literalText = ({notation}: ExactNumericLiteral) => exactNumericNotation(notation).replace('-', '−');
const deltaText = (literal: ExactNumericLiteral) => `${literal.value.numerator > 0 ? '+' : ''}${literalText(literal)}`;

function MovementLine({data, solved}: {data: ToolData; solved: boolean}) {
    const {axis, positions, displacements} = data;
    const x = (tickIndex: number) => 38 + tickIndex * 724 / (axis.ticks.length - 1);
    const axisY = 126;
    return <svg className="w-full rounded-xl border border-slate-300 bg-white" viewBox="0 0 800 164"
        aria-label="Height number line with equal steps" data-role="height-number-line">
        <line x1="20" x2="780" y1={axisY} y2={axisY} stroke="#334155" strokeWidth="2" />
        <path d={`M 20 ${axisY} l 8 -4 v 8 z M 780 ${axisY} l -8 -4 v 8 z`} fill="#334155" />
        {axis.ticks.map((tick, index) => <g key={index} data-tick-index={index}>
            <line x1={x(index)} x2={x(index)} y1={axisY - 5} y2={axisY + 5} stroke="#334155" strokeWidth="1.5" />
            <text x={x(index)} y="151" textAnchor="middle" fill="#334155" fontSize="16" fontWeight={index === axis.zeroIndex ? '700' : undefined}>
                {numeral(tick)}
            </text>
        </g>)}
        <circle cx={x(positions[0].tickIndex)} cy={axisY} r="5" fill="#4338ca" data-role="height-start" />
        <text x={x(positions[0].tickIndex)} y="113" textAnchor="middle" fill="#4338ca" fontSize="15" fontWeight="700">Start</text>
        {solved && displacements.map((delta, index) => {
            const from = x(positions[index]!.tickIndex);
            const to = x(positions[index + 1]!.tickIndex);
            const y = 33 + 43 * index;
            const arrowBase = to - 9 * Math.sign(to - from);
            return <g key={delta.id} data-role="height-jump" data-from={positions[index]!.tickIndex} data-to={positions[index + 1]!.tickIndex}>
                <line x1={from} x2={to} y1={y} y2={y} stroke="#047857" strokeWidth="2.5" />
                <path d={`M ${to} ${y} L ${arrowBase} ${y - 5} L ${arrowBase} ${y + 5} Z`} fill="#047857" />
                <line x1={to} x2={to} y1={y + 7} y2={axisY - 6} stroke="#047857" strokeDasharray="4 4" />
                <text x={(from + to) / 2} y={y - 8} textAnchor="middle" fill="#065f46" fontSize="16" fontWeight="700">{deltaText(delta)} m</text>
                <circle cx={to} cy={axisY} r="4" stroke="#047857" strokeWidth="2" fill="#fff" />
            </g>;
        })}
    </svg>;
}

const keyboard = ['7', '8', '9', '+', '4', '5', '6', '±', '1', '2', '3', '=', '0', '.'];

function CalculatorWork({data, solved}: {data: ToolData; solved: boolean}) {
    return <div className="flex flex-wrap items-start gap-5" data-role="height-calculator">
        <div className="w-48 rounded-2xl bg-slate-800 p-3">
            <div className="rounded-md bg-slate-100 px-2 py-1 text-right font-mono text-lg text-slate-900" data-role="calculator-start-display">
                {numeral(data.positions[0].value)}
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
                {keyboard.map(key => <span key={key} className="rounded bg-slate-600 px-1 py-0.5 text-center font-mono text-white">{key}</span>)}
            </div>
        </div>
        {solved && <ol className="grow space-y-3" data-role="calculator-steps">
            {data.displacements.map((delta, index) => {
                const digits = [...literalText(delta).replace('−', '')];
                const keys = ['+', ...digits, ...(delta.value.numerator < 0 ? ['±'] : []), '='];
                return <li key={delta.id} className="rounded-lg border border-emerald-300 bg-emerald-50 p-3">
                    <div className="flex flex-wrap items-center gap-1">
                        <span className="mr-1">Keys</span>
                        {keys.map((key, keyIndex) => <kbd key={keyIndex} className="rounded border border-slate-400 bg-white px-1.5 font-mono">{key}</kbd>)}
                    </div>
                    <p className="mt-2 font-mono" data-role="calculator-result-display">
                        {numeral(data.positions[index]!.value)} + ({deltaText(delta)}) = {numeral(data.positions[index + 1]!.value)}
                    </p>
                </li>;
            })}
        </ol>}
    </div>;
}

export function RationalToolChoiceCore({config, payload}: {config: RationalToolChoiceViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'calculation', 'axis', 'positions', 'displacements']);
    if (config.tool !== 'numberline' && config.tool !== 'calculator') {
        throw new ViewValidationError(VIEW_ID, 'Expected a number line or calculator configuration.');
    }
    if (!isRationalProblemCalculationProblem(data) || data.profile !== 'tool'
        || data.displacements.some(delta => delta.value.numerator === 0 || delta.notation.kind !== 'decimal')) {
        throw new ViewValidationError(VIEW_ID, 'Expected two exact height changes on a common scale.');
    }
    const [start, middle, end] = data.positions;
    const [first, second] = data.displacements;
    const solved = payload.isSolutionView;
    const isNumberline = config.tool === 'numberline';
    return <main className="w-[840px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Find the lift’s final height</h1>
        <p>A lift starts at {numeral(start.value)} m relative to a platform at 0 m. It moves {deltaText(first)} m, then {deltaText(second)} m.</p>
        {!solved && <p>Choose a number line or a calculator. Explain why it helps, and show how you use it to find the final height.</p>}
        {solved && <p>{isNumberline
            ? 'A number line shows the direction and size of each move from the previous height.'
            : 'A calculator keeps the first result on the display so you can add the next signed change without rounding.'}</p>}
        {isNumberline ? <MovementLine data={data} solved={solved} /> : <CalculatorWork data={data} solved={solved} />}
        {solved && <div className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" data-role="height-final-answer">
            {isNumberline && <p>First jump ends at {numeral(middle.value)} m. The second jump starts there and ends at {numeral(end.value)} m.</p>}
            <p className="font-semibold">Final height: {numeral(end.value)} m.
                {end.sign === 0 ? ' The lift is level with the platform.'
                    : ` The lift is ${numeral(end.magnitude)} m ${end.sign < 0 ? 'below' : 'above'} the platform.`}</p>
        </div>}
    </main>;
}

export const RationalToolChoice = withConfig(RationalToolChoiceViewSchema, RationalToolChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<RationalToolChoice payload={payload} />);
    };
}
