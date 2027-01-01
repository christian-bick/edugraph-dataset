import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {PlaneLine, PlaneSystemTrial} from '../../../../types/equations-and-slope.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlanarLinearSystemProblem} from '../../../../types/problem-guards/planar-linear-system.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PlanarSystemEquations} from '../planar-linear-system-rendering.tsx';
import {LinearSystemTrialsViewSchema, type LinearSystemTrialsViewConfig} from './spec.ts';
import {calculateLinearTrialSheet, fillLinearTrialSheet, linearTrialSeedFormulas, type LinearTrialFormulas} from './workbook.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'linear-system-trials';
const cell = 'border border-slate-300 px-2 py-1 text-center';

function PaperTable({rows, solved}: {rows: readonly PlaneSystemTrial[]; solved: boolean}) {
    return <table aria-label="Ordered trial pairs" className="w-full border-collapse text-base">
        <thead className="bg-slate-100"><tr>{['Trial x', 'y from equation 1', 'Left side of equation 2', 'Matches?'].map(label =>
            <th key={label} scope="col" className={cell}>{label}</th>)}</tr></thead>
        <tbody>{rows.map(({x, y, secondLeft, matches}) => <tr key={x} className={solved && matches ? 'bg-emerald-100' : undefined}>
            {[x, solved ? y : '—', solved ? secondLeft : '—', solved ? matches ? 'Yes' : 'No' : '—'].map((value, index) =>
                <td key={index} className={cell}>{value}</td>)}
        </tr>)}</tbody>
    </table>;
}

function TrialSheet({rows, lines: [first, second], solved}: {
    rows: readonly PlaneSystemTrial[]; lines: readonly [PlaneLine, PlaneLine]; solved: boolean;
}) {
    const [inputs, setInputs] = useState(rows.map(row => String(row.x)));
    const [formulas, setFormulas] = useState<LinearTrialFormulas>(() =>
        solved ? fillLinearTrialSheet(linearTrialSeedFormulas(first, second), rows.length) : {});
    const computed = calculateLinearTrialSheet(inputs, formulas);
    const style = 'w-full rounded border border-slate-400 px-1 py-1 font-mono text-sm';
    return <>
        <div className="overflow-x-auto">
            <table aria-label="Linked system trial spreadsheet" className="w-full min-w-[560px] table-fixed border-collapse text-base">
                <thead className="bg-slate-100"><tr><th scope="col" className={`${cell} w-14`}>Row</th>
                    {['A · Trial x', 'B · y from equation 1', 'C · Left side of equation 2'].map(label =>
                        <th key={label} scope="col" className={cell}>{label}</th>)}</tr></thead>
                <tbody>{computed.map(({left, y}, index) => {
                    const row = index + 2;
                    return <tr key={row} className={solved && left === second.c ? 'bg-emerald-100' : undefined}>
                        <th scope="row" className={cell}>{row}</th>
                        <td className={cell}><input type="number" step="1" value={inputs[index]} aria-label={`Trial input in A${row}`}
                            className={style} onChange={event => {
                                const value = event.target.value;
                                setInputs(previous => previous.map((entry, col) => col === index ? value : entry));
                            }} /></td>
                        {(['B', 'C'] as const).map(column => {
                            const address = `${column}${row}` as const;
                            const result = column === 'B' ? y : left;
                            return <td key={address} data-cell={address} className={cell}>
                                <input type="text" spellCheck={false} aria-label={`Formula in ${address}`} className={style}
                                    value={formulas[address] ?? ''} onChange={event => {
                                        const value = event.target.value;
                                        setFormulas(previous => ({...previous, [address]: value}));
                                    }} />
                                {result !== undefined && <output className="block font-mono font-semibold">{result}</output>}
                            </td>;
                        })}
                    </tr>;
                })}</tbody>
            </table>
        </div>
        <button type="button" onClick={() => setFormulas(previous => fillLinearTrialSheet(previous, rows.length))}
            disabled={!formulas.B2?.trim().startsWith('=') || !formulas.C2?.trim().startsWith('=')}
            className="rounded bg-blue-800 px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-700">
            Fill formulas down
        </button>
    </>;
}

export function LinearSystemTrialsCore({payload, config}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: LinearSystemTrialsViewConfig}) {
    const {data} = payload.problem;
    if (!isPlanarLinearSystemProblem(data) || data.profile !== 'trials' || !data.trialStudy) {
        throw new ViewValidationError(VIEW_ID, 'Expected one ordered trial study with an attainable common pair.');
    }
    const {rows} = data.trialStudy;
    const found = rows.find(row => row.matches)!;
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Find the common pair by ordered trials">
        <PlanarSystemEquations data={data} />
        <p>For each listed x, use equation 1 to find y. Substitute the pair into the left side of equation 2
            and compare it with {data.lines[1].c}. Which ordered pair satisfies both equations?</p>
        {config.sheet
            ? <><p>Enter formulas with <code>=</code> in B2 and C2. Use A2 to calculate y in B2 and use A2 and B2 to test the pair in C2.
                Fill down and check the matching row.</p>
                <TrialSheet key={`${payload.seed}:${solved}`} rows={rows} lines={data.lines} solved={solved} /></>
            : <PaperTable rows={rows} solved={solved} />}
        {solved && <WorkedAnswer>
            <p><strong>({found.x}, {found.y})</strong> satisfies both equations. Equation 1 determines its y value, and equation 2 gives
                {' '}{found.secondLeft}, exactly the required constant.</p>
            <p>The lines have different slopes, so only this one pair can satisfy both.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const LinearSystemTrials = withConfig(LinearSystemTrialsViewSchema, LinearSystemTrialsCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<LinearSystemTrials payload={payload} />);
    };
}
