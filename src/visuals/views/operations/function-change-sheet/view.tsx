import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {FunctionIntervalRateProblem} from '../../../../types/function-interval-rate-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {FunctionChangeSheetViewSchema} from './spec.ts';
import {type ChangeRow, changeRows, rateWorksheet, readRateFormula, readValueFormula} from './worksheet.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-change-sheet';
const cell = 'border border-slate-300 px-2 py-2 align-top';
const formulaClass = 'w-full rounded border border-slate-400 px-1 py-1 font-mono text-sm';

function ChangeWorkbook({data, answer}: {data: FunctionIntervalRateProblem; answer: boolean}) {
    const sheet = rateWorksheet(data);
    const [values, editValues] = useState<Partial<Record<ChangeRow, string>>>({});
    const [rates, editRates] = useState<Partial<Record<ChangeRow, string>>>({});
    const formulas = (row: ChangeRow) => answer ? sheet.valueFormula(row) : values[row] ?? '';
    const outputs = Object.fromEntries(changeRows.map(row => [row, readValueFormula(formulas(row), sheet.inputs)]));
    const laterRates = (['3', '4'] as const).map(row => readRateFormula(sheet.rateFormula(row), sheet.inputs, outputs)!);
    const describeChange = (rate: number) => rate === 0 ? 'no net change' : `a ${rate < 0 ? 'fall' : 'rise'} of ${Math.abs(rate)} °C per minute`;
    return <>
        <table className="w-full table-fixed border-collapse border border-slate-300 text-left text-base" aria-label="Temperature interval rates spreadsheet">
            <thead className="bg-slate-100"><tr><th className={`${cell} w-14`}>Row</th>
                <th className={`${cell} w-28`}>A · Time (min)</th><th className={cell}>B · Temperature (°C)</th>
                <th className={cell}>C · Rate (°C/min)</th></tr></thead>
            <tbody>{changeRows.map(row => {
                const delta = row === '2' ? undefined : answer ? sheet.rateFormula(row) : rates[row] ?? '';
                const rate = delta === undefined ? undefined : readRateFormula(delta, sheet.inputs, outputs);
                return <tr key={row}>
                    <th scope="row" className={`${cell} bg-slate-50`}>{row}</th>
                    <td className={cell}>{sheet.inputs[row]}</td>
                    <td className={cell}>
                        {answer ? <code>{formulas(row)}</code> : <input className={formulaClass} aria-label={`Formula in B${row}`}
                            value={formulas(row)} onChange={event => editValues(previous => ({...previous, [row]: event.target.value}))} />}
                        {outputs[row] !== undefined && <output className="block font-semibold text-emerald-900">{outputs[row]}</output>}
                    </td>
                    <td className={cell}>
                        {delta !== undefined && (answer ? <code>{delta}</code> : <input className={formulaClass} aria-label={`Formula in C${row}`}
                            value={delta} onChange={event => editRates(previous => ({...previous, [row]: event.target.value}))} />)}
                        {rate !== undefined && <output className="block font-semibold text-emerald-900">{rate}</output>}
                    </td>
                </tr>;
            })}</tbody>
        </table>
        {answer && <WorkedAnswer>
            <p>The intervals have the same length, {sheet.inputs['3'] - sheet.inputs['2']} minutes.
                Divide the temperature change by this time difference.</p>
            <p>The first interval shows {describeChange(laterRates[0]!)}. The second shows {describeChange(laterRates[1]!)}.
                The average rate increases from {laterRates[0]} to {laterRates[1]} °C/min.</p>
        </WorkedAnswer>}
    </>;
}

export function FunctionChangeSheetCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!data || data.context !== 'heated-surface' || data.linearSlope !== null || !Number.isSafeInteger(data.factor)
        || data.factor <= 0 || data.lastInput <= data.firstInput) {
        throw new ViewValidationError(VIEW_ID, 'Expected one quadratic temperature model and consecutive equal intervals.');
    }
    return <ExerciseCard title="Compare temperature changes in a spreadsheet">
        <p>During the experiment the model is <i>T</i>(<i>t</i>) = {data.factor}(<i>t</i> − {data.vertexInput})
            <sup>2</sup> + {data.vertexOutput}, with time in minutes and temperature in °C.</p>
        <p>Enter the rule as a formula in column B. In column C, divide each difference in temperature by the corresponding
            difference in time. Compare the direction and size of the two average changes.</p>
        <ChangeWorkbook data={data} answer={isSolutionView} key={`${seed}-${isSolutionView}`} />
    </ExerciseCard>;
}

const View = withConfig(FunctionChangeSheetViewSchema, FunctionChangeSheetCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
