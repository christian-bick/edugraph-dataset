import type {ReactNode} from 'react';
import type {EverydayFunctionRecordsProblem} from '../../../types/problems.ts';
import type {FunctionPoint} from '../../../types/functions-and-bivariate-statistics.ts';
import {isEverydayFunctionRecordsProblem} from '../../../types/problem-guards/everyday-function-records.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

const contexts = {
    'ticket-purchase': {
        premise: 'A venue sells tickets at the same price per ticket.',
        input: 'Number of tickets', output: 'Total ticket cost (€)', inputUnit: 'tickets', outputUnit: 'euros',
        rule: (amount: number) => `Each ticket costs ${amount} euros. Multiply the number of tickets by that price to get the total cost.`
    },
    'poster-order': {
        premise: 'A print shop prepares a poster order.',
        input: 'Number of posters', output: 'Total print cost (€)', inputUnit: 'posters', outputUnit: 'euros',
        rule: (amount: number, fixed: number) => `The shop charges ${fixed} euros for setup and ${amount} euros for each poster. Add the setup charge to the cost of the posters.`
    },
    'supply-crate': {
        premise: 'Identical supply packs are put into a crate.',
        input: 'Number of packs', output: 'Loaded crate mass (kg)', inputUnit: 'packs', outputUnit: 'kilograms',
        rule: (amount: number, fixed: number) => `The empty crate has a mass of ${fixed} kilograms. Add ${amount} kilograms for each pack placed in the crate.`
    }
} as const;

export type FunctionRecordColumns = Readonly<{input: string; output: string}>;
export const MAX_RECORD_OUTPUT = 20;

export function functionRecordContext(viewId: string, data: EverydayFunctionRecordsProblem) {
    validateProblemData(viewId, data, ['kind', 'context', 'fixedAmount', 'amountPerItem', 'records']);
    if (!isEverydayFunctionRecordsProblem(data)) {
        throw new ViewValidationError(viewId, 'Expected one contextual function and its five consistent integer records.');
    }
    return contexts[data.context];
}

export function FunctionRecordsTable({rows, columns, outputCell}: {
    rows: readonly FunctionPoint[];
    columns: FunctionRecordColumns;
    outputCell?: (point: FunctionPoint, index: number) => ReactNode;
}) {
    return <table aria-label="Function value table" className="w-full border-collapse text-center text-base">
        <thead className="bg-indigo-100"><tr>
            <th scope="col" className="border border-slate-300 px-2 py-1.5">{columns.input}</th>
            <th scope="col" className="border border-slate-300 px-2 py-1.5">{columns.output}</th>
        </tr></thead>
        <tbody className="bg-white">
            {rows.map((point, index) => <tr key={point.x} data-input={point.x}>
                <th scope="row" className="border border-slate-300 px-2 py-1 font-normal">{point.x}</th>
                <td className="border border-slate-300 px-2 py-1 tabular-nums">{outputCell ? outputCell(point, index) : point.y}</td>
            </tr>)}
        </tbody>
    </table>;
}

export function RecordPlot({columns, given = [], plotted = [], horizontalMax = 6, verticalMax = MAX_RECORD_OUTPUT}: {
    columns: FunctionRecordColumns;
    given?: readonly FunctionPoint[];
    plotted?: readonly FunctionPoint[];
    horizontalMax?: number;
    verticalMax?: number;
}) {
    const left = 43, right = 415, top = 29, bottom = 245;
    const x = (n: number) => left + n * (right - left) / horizontalMax;
    const y = (n: number) => bottom - n * (bottom - top) / verticalMax;
    const ticks = (size: number) => Array.from({length: size + 1}, (_, index) => index);
    const point = ({x: valueX, y: valueY}: FunctionPoint, category: 'given' | 'plotted') =>
        <circle key={`${valueX},${valueY}`} data-point={category} data-x={valueX} data-y={valueY}
            cx={x(valueX)} cy={y(valueY)} r="5" fill={category === 'given' ? '#1e3a8a' : '#047857'} stroke="white" strokeWidth="1">
            <title>{`${category === 'given' ? 'Given' : 'Plotted'} point (${valueX}, ${valueY})`}</title>
        </circle>;
    return <svg viewBox="0 0 442 294" className="block w-full rounded-md border border-slate-200 bg-white"
        role="img" aria-label={`Coordinate graph with ${columns.input} horizontally and ${columns.output} vertically`}>
        {ticks(horizontalMax).map(tick => <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} stroke={tick % 2 === 0 ? '#cbd5e1' : '#e2e8f0'} />
            {(horizontalMax < 10 || tick % 2 === 0) && <text x={x(tick)} y={bottom + 17} textAnchor="middle" fontSize="12">{tick}</text>}
        </g>)}
        {ticks(verticalMax).map(tick => <g key={tick}>
            <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={tick % 2 === 0 ? '#cbd5e1' : '#e2e8f0'} />
            {(verticalMax < 10 || tick % 2 === 0) && <text x={left - 7} y={y(tick) + 4} textAnchor="end" fontSize="12">{tick}</text>}
        </g>)}
        <path d={`M ${left} ${top} V ${bottom} H ${right}`} fill="none" stroke="#334155" strokeWidth="1.5" />
        <text x={left} y="18" fontSize="14" fontWeight="600">{columns.output}</text>
        <text x={(left + right) / 2} y="284" textAnchor="middle" fontSize="14" fontWeight="600">{columns.input}</text>
        {given.map(value => point(value, 'given'))}
        {plotted.map(value => point(value, 'plotted'))}
    </svg>;
}

export const recordPair = ({x, y}: FunctionPoint) => `(${x}, ${y})`;
