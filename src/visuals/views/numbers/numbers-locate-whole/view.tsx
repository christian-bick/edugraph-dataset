import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isWholeNumberIntervalProblem} from '../../../../types/problem-guards/whole-number-interval.ts';
import type {WholeNumberInterval} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type NumbersLocateWholeViewConfig, NumbersLocateWholeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numbers-locate-whole';
const numberFormatter = new Intl.NumberFormat('en-US');

function IntervalLine({interval, isSolutionView}: {interval: WholeNumberInterval; isSolutionView: boolean}) {
    const {ticks, pointIndex} = interval;
    const value = numberFormatter.format(ticks[pointIndex]!);
    const firstX = 64;
    const lastX = 692;
    const axisY = 58;
    const tickX = (index: number) => firstX + index * (lastX - firstX) / (ticks.length - 1);

    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            {!isSolutionView && (
                <p className="text-center text-lg font-semibold" data-role="numberline-request">{`Mark ${value} on the number line.`}</p>
            )}
            <svg viewBox="0 0 756 101" className="block w-full" role="img" aria-label="Increasing whole-number line">
                <line x1="42" x2="718" y1={axisY} y2={axisY} stroke="#334155" strokeWidth="2" />
                <polygon points="726,58 716,52 716,64" fill="#334155" />
                {ticks.map((tick, index) => {
                    const marked = isSolutionView && index === pointIndex;
                    return (
                        <g key={tick}>
                            <line x1={tickX(index)} x2={tickX(index)} y1={marked ? 44 : 51} y2={marked ? 72 : 65}
                                stroke="#334155" strokeWidth="2" data-role="numberline-tick" data-tick-index={index} />
                            {index < 2 && (
                                <text x={tickX(index)} y="88" textAnchor="middle" fontSize="16" fill="#334155" data-role="numberline-anchor">
                                    {numberFormatter.format(tick)}
                                </text>
                            )}
                        </g>
                    );
                })}
                {isSolutionView && (
                    <g data-role="numberline-marker" data-tick-index={pointIndex}>
                        <circle cx={tickX(pointIndex)} cy={axisY} r="7" fill="#047857" stroke="white" strokeWidth="2" />
                        <text x={tickX(pointIndex)} y="33" textAnchor="middle" fontSize="17" fontWeight="700" fill="#047857">{value}</text>
                    </g>
                )}
            </svg>
        </div>
    );
}

export function NumbersLocateWholeCore({payload}: {
    config: NumbersLocateWholeViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'intervals']);
    if (!isWholeNumberIntervalProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected two exact whole-number lines, with the second point at one million.');
    }

    return (
        <div className="w-[804px] space-y-3 rounded-2xl bg-white p-6 font-sans text-slate-900">
            {data.intervals.map((interval, index) => (
                <IntervalLine interval={interval} isSolutionView={isSolutionView} key={index} />
            ))}
        </div>
    );
}

export const NumbersLocateWhole = withConfig(NumbersLocateWholeViewSchema, NumbersLocateWholeCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<NumbersLocateWhole payload={payload} />);
        }
    };
}
