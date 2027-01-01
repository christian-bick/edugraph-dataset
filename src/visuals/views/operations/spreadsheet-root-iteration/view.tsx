import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isIrrationalRootSheetInput, isPowerRootMethodTraceProblem, type RootTracePlan} from '../../../../types/power-root-method-trace.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SpreadsheetRootIterationViewSchema, type SpreadsheetRootIterationViewConfig} from './spec.ts';
import {evaluateRootSheet, fillRootSheetDown, rootSheetRows, seedRow, type RootSheetFormulas, workedRootSheetFormulas} from './workbook.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'spreadsheet-root-iteration';
const sheetHeadings = ['Lower endpoint', 'Upper endpoint', 'Midpoint', 'Midpoint squared'];
const cell = 'border border-slate-300 px-2 py-1 text-center';

function RootWorkbook({data, solved}: {data: RootTracePlan; solved: boolean}) {
    const {updates, trace: {seed}} = data.sheet;
    const [input, setInput] = useState(String(data.radicand));
    const [formulas, setFormulas] = useState<RootSheetFormulas>(() => solved ? workedRootSheetFormulas(updates) : {});
    const rows = rootSheetRows(updates);
    const radicand = Number(input);
    const validInput = isIrrationalRootSheetInput(radicand);
    const calculations = validInput ? evaluateRootSheet(formulas, radicand, seed[1], updates) : {};
    const lastRow = seedRow + updates;
    const lower = calculations[`A${lastRow}`], upper = calculations[`B${lastRow}`];
    const inputClass = 'w-full rounded border border-slate-400 px-1 py-1 font-mono text-xs';
    const canFill = (['A5', 'B5', 'C5', 'D5'] as const).every(address => formulas[address]?.trim().startsWith('='));
    return <>
        <div className="flex flex-wrap gap-3 text-base">
            <label className="rounded border border-slate-300 px-3 py-2">B1 · Radicand
                <input type="number" min="2" max="99" step="1" value={input} onChange={event => setInput(event.target.value)}
                    className="ml-2 w-20 rounded border border-slate-400 p-1 font-mono" aria-label="Radicand in B1" aria-invalid={!validInput} />
            </label>
            <p className="rounded border border-slate-300 px-3 py-2">B2 · Fixed upper seed <strong>{seed[1]}</strong></p>
        </div>
        {!validInput && <p role="status" className="text-sm text-red-800">Use a whole number from 2 through 99 that is not a perfect square.</p>}
        <div className="overflow-x-auto">
            <table aria-label="Linked square-root spreadsheet" className="w-full min-w-[595px] table-fixed border-collapse text-base">
                <thead className="bg-slate-100"><tr><th className={`${cell} w-12`} scope="col">Row</th>
                    {sheetHeadings.map((heading, index) => <th className={cell} scope="col" key={heading}>
                        {'ABCD'[index]} · {heading}</th>)}</tr></thead>
                <tbody>{rows.map(({row, cells}) => <tr key={row}>
                    <th scope="row" className={`${cell} bg-slate-100`}>{row}</th>
                    {cells.map(address => <td key={address} data-cell={address} className={`${cell} align-top`}>
                        <input type="text" spellCheck={false} aria-label={`Formula in ${address}`} className={inputClass}
                            value={formulas[address] ?? ''} onChange={event => setFormulas(previous => ({...previous, [address]: event.target.value}))} />
                        {calculations[address] !== undefined && <output className="block font-mono text-sm font-bold text-emerald-950">
                            {calculations[address]}</output>}
                    </td>)}
                    {row === lastRow && <td colSpan={2} className={`${cell} bg-slate-50 text-sm`}>Final bracket</td>}
                </tr>)}</tbody>
            </table>
        </div>
        <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={!canFill} onClick={() => setFormulas(previous => fillRootSheetDown(previous, updates))}
                className="rounded bg-blue-800 px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-700">
                Fill row 5 down
            </button>
            {lower !== undefined && upper !== undefined && <output className="font-semibold" aria-label="Final bracket">
                Row {lastRow} gives [{lower}, {upper}]
                {lower >= 0 && lower ** 2 < radicand && radicand < upper ** 2 && upper > lower
                    ? <> for √{radicand}.</> : <>. Check that the endpoint squares enclose {radicand}.</>}
            </output>}
        </div>
        {solved && <WorkedAnswer>
            <p>Start with 0 and the fixed upper seed. Each lower and upper formula checks the previous row’s midpoint square
                against the radicand in <code>$B$1</code>. If that square is below the radicand, replace the lower endpoint.
                Otherwise replace the upper endpoint.</p>
            <p>Fill down through row {lastRow} for {updates} updates. Absolute references keep pointing to the input cells
                as the relative references move to the preceding row. Edit B1 to test the linked bracket.</p>
        </WorkedAnswer>}
    </>;
}

export function SpreadsheetRootIterationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: SpreadsheetRootIterationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isPowerRootMethodTraceProblem(data) || data.operation !== 'root') {
        throw new ViewValidationError(VIEW_ID, 'Expected one irrational square-root iteration.');
    }
    return <ExerciseCard title="Build a square-root iteration in a spreadsheet">
        <p>Use B1 for the radicand and B2 for the fixed upper seed. In row 4, use 0 for the lower seed and reference B2
            for the upper seed. Find the midpoint and its square.</p>
        <p>In row 5, use <code>IF</code> to keep the half whose endpoint squares enclose the radicand.
            Use a fixed reference for B1 and relative references to the preceding row. Enter formulas with <code>=</code>,
            fill down for {data.sheet.updates} updates and report the last bracket. Change B1 to check that the sheet updates.</p>
        <RootWorkbook key={`${payload.seed}:${data.radicand}:${payload.isSolutionView}`} data={data} solved={payload.isSolutionView} />
    </ExerciseCard>;
}

export const SpreadsheetRootIteration = withConfig(SpreadsheetRootIterationViewSchema, SpreadsheetRootIterationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SpreadsheetRootIteration payload={payload} />);
    };
}
