import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMultistepPercentProblem} from '../../../../types/problem-guards/multistep-percent.ts';
import type {RatioRational} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {percentRationalText} from '../percent-quantity-presentation.ts';
import {LinkedPercentageSheetViewSchema} from './spec.ts';
import {addresses, calculatePercentageCell, percentageWorkbook, workedPercentageFormulas} from './workbook.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'linked-percentage-sheet';
const headings = ['Base in dollars', 'Rate or term', 'Change in dollars', 'Result in dollars'];

function amount(value: RatioRational, isPercent = false) {
    const numerator = value.numerator * (isPercent ? 100 : 1);
    const valueText = 100 % value.denominator === 0
        ? (numerator / value.denominator).toFixed(2).replace(/\.00$/, '')
        : percentRationalText({numerator, denominator: value.denominator});
    return isPercent ? `${valueText}%` : valueText;
}

function PercentageEditor({model, solved}: {model: ReturnType<typeof percentageWorkbook>; solved: boolean}) {
    const {workbook, rowNames} = model;
    const [formulas, setFormulas] = useState(() => solved ? workedPercentageFormulas(workbook) : {});

    return (
        <table aria-label="Linked percentage spreadsheet" className="w-full table-fixed border-collapse border border-slate-300 text-left text-base">
            <thead className="bg-slate-100"><tr>
                <th scope="col" className="w-24 border border-slate-300 px-2 py-2">Stage</th>
                {headings.map((label, index) => (
                    <th scope="col" key={label} className="border border-slate-300 px-2 py-2">
                        <span className="block text-sm text-slate-600">{'ABCD'[index]}</span>{label}
                    </th>
                ))}
            </tr></thead>
            <tbody>{addresses.map((row, rowIndex) => (
                <tr key={row[0]}>
                    <th scope="row" className="border border-slate-300 bg-slate-100 px-2 py-3 align-top">
                        <span className="block text-sm text-slate-600">{rowIndex + 2}</span>{rowNames[rowIndex]}
                    </th>
                    {row.map(address => {
                        const cell = workbook[address];
                        if ('value' in cell) return <td key={address} className="border border-slate-300 bg-sky-50 px-2 py-3 align-top" data-cell={address}>
                            <span className="block text-sm text-slate-700">{cell.label}</span>
                            <span className="font-bold tabular-nums">{amount(cell.value, cell.percent)}</span>
                        </td>;
                        const result = calculatePercentageCell(address, workbook, formulas);
                        return <td key={address} data-cell={address} className={`border border-slate-300 p-2 align-top ${solved ? 'bg-emerald-50' : 'bg-white'}`}>
                            <input type="text" spellCheck={false} aria-label={`Formula in ${address}`} className="w-full rounded border border-slate-400 px-1 py-1 font-mono text-sm"
                                value={formulas[address] ?? ''} onChange={event => setFormulas(previous => ({...previous, [address]: event.target.value}))} />
                            {result && <output className="mt-1 block font-bold tabular-nums text-emerald-950" data-role="spreadsheet-result">{amount(result)}</output>}
                        </td>;
                    })}
                </tr>
            ))}</tbody>
        </table>
    );
}

export function LinkedPercentageSheetCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (!isMultistepPercentProblem(data) || data.kind !== 'simple-interest' && data.kind !== 'linked-percent-adjustments') {
        throw new ViewValidationError(VIEW_ID, 'Expected a supported sequence of reference amounts and percentage adjustments.');
    }
    const model = percentageWorkbook(data);
    return (
        <main className="w-[790px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">{model.context}</p>
            <p className="mb-4 mt-2 text-lg font-semibold">Complete the empty cells with formulas. Start with = and use cell references with *, + or −. Record the final amount.</p>
            <PercentageEditor key={`${seed}-${isSolutionView}`} model={model} solved={isSolutionView} />
            {isSolutionView && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-lg text-emerald-950" data-role="spreadsheet-explanation">
                {data.kind === 'simple-interest'
                    ? 'A3 refers back to A2, so the term uses the original principal. C3 multiplies the one-year interest by the number of years.'
                    : 'A3 refers to D2, so the second rate uses the result of the first stage.'}
            </p>}
        </main>
    );
}

const LinkedPercentageSheet = withConfig(LinkedPercentageSheetViewSchema, LinkedPercentageSheetCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<LinkedPercentageSheet payload={payload} />);
    };
}
