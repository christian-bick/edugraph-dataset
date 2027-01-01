import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPracticalFunctionAssignment} from '../../../../types/problem-guards/practical-function-assignment.ts';
import type {PracticalFunctionAssignmentProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {percentRationalText} from '../percent-quantity-presentation.ts';
import {PracticalModelSheetViewSchema} from './spec.ts';
import {calculateModelValue, type ModelRow, practicalModelWorkbook} from './workbook.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'practical-model-sheet';
const tableCell = 'border border-slate-300 px-3 py-2 align-top';
const editor = 'w-full rounded border border-slate-400 px-2 py-1 font-mono text-base';

function Spreadsheet({data, solved}: {data: PracticalFunctionAssignmentProblem; solved: boolean}) {
    const workbook = practicalModelWorkbook(data);
    const [inputs, updateInputs] = useState<Partial<Record<ModelRow, string>>>({});
    const [formulas, updateFormulas] = useState<Partial<Record<ModelRow, string>>>({});
    return (
        <table className="w-full table-fixed border-collapse border border-slate-300 text-left text-base" aria-label="Practical spreadsheet model">
            <thead className="bg-slate-100">
                <tr>
                    <th scope="col" className={`${tableCell} w-12`}>Row</th>
                    <th scope="col" className={`${tableCell} w-40`}><span className="block text-sm text-slate-600">A</span>{workbook.input}</th>
                    <th scope="col" className={tableCell}><span className="block text-sm text-slate-600">B</span>{workbook.output}</th>
                    <th scope="col" className={`${tableCell} w-44`}><span className="block text-sm text-slate-600">D</span>Fixed quantities</th>
                </tr>
            </thead>
            <tbody>{workbook.rows.map(({row, input, formula, result}) => {
                const entered = inputs[row] ?? '';
                const rule = formulas[row] ?? '';
                const value = solved ? result : calculateModelValue(rule, row, entered, data);
                return (
                    <tr key={row}>
                        <th scope="row" className={`${tableCell} bg-slate-100`}>{row}</th>
                        <td className={tableCell}>{solved ? input :
                            <input className={editor} inputMode="numeric" aria-label={`Input in A${row}`} value={entered}
                                onChange={event => updateInputs(previous => ({...previous, [row]: event.target.value}))} />}</td>
                        <td className={tableCell}>
                            {solved ? <span className="font-mono">{formula}</span> :
                                <input className={editor} spellCheck={false} aria-label={`Formula in B${row}`} value={rule}
                                    onChange={event => updateFormulas(previous => ({...previous, [row]: event.target.value}))} />}
                            {value && <output className="mt-1 block font-bold text-emerald-950" data-role="model-output">{percentRationalText(value)}</output>}
                        </td>
                        <td className={`${tableCell} bg-slate-50`}>
                            {row === '2' && <><span className="block text-sm">{workbook.parameter}</span><b>{data.coefficient}</b></>}
                            {row === '3' && data.model === 'affine' && <><span className="block text-sm">Booking fee (€)</span><b>{data.intercept}</b></>}
                        </td>
                    </tr>
                );
            })}</tbody>
        </table>
    );
}

export function PracticalModelSheetCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!isPracticalFunctionAssignment(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact practical function with three distinct inputs.');
    }
    const workbook = practicalModelWorkbook(data);
    return (
        <main className="w-[720px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
            <p className="text-xl">{workbook.context}</p>
            <p className="my-3 text-lg">
                Enter {data.inputs.join(', ')} in column A. Use formulas starting with = in column B to calculate the corresponding values.
                Use the given constants and the input in each row.
            </p>
            <Spreadsheet data={data} key={`${seed}-${isSolutionView}`} solved={isSolutionView} />
            <p className="mt-3 text-lg font-semibold">{workbook.question}</p>
            {isSolutionView && <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-lg font-semibold text-emerald-950" data-role="contextual-answer">
                Cell B4 gives {percentRationalText(workbook.rows[2]!.result)} {workbook.unit}.
            </p>}
        </main>
    );
}

const PracticalModelSheet = withConfig(PracticalModelSheetViewSchema, PracticalModelSheetCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<PracticalModelSheet payload={payload} />);
    };
}
