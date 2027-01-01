import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {exactIntersectionTrials, linearIntersectionSides} from '../../../../types/problem-guards/equation-method.ts';
import {isExactQuadraticIntersection} from '../../../../types/problem-guards/quadratic-function-intersections.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {equationNumber, LinearEquationPremise, sheetSideFormula, validateExactLinearIntersection} from '../linear-equation-method-rendering.tsx';
import {QuadraticEquationTrials} from '../quadratic-equation-trials.tsx';
import {EquationTrialsViewSchema, type EquationTrialsViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-trials';
const cell = 'min-w-20 border border-slate-300 px-4 py-1 text-center';
const blank = <span className="inline-block w-12 border-b border-slate-500" aria-label="Blank entry">&nbsp;</span>;

export function EquationTrialsCore({config, payload}: {config: EquationTrialsViewConfig; payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (isExactQuadraticIntersection(data)) {
        if (typeof config.spreadsheet !== 'boolean') throw new ViewValidationError(id, 'Expected a prepared presentation mode.');
        return <QuadraticEquationTrials data={data} spreadsheet={config.spreadsheet}
            solved={payload.isSolutionView} key={`${payload.seed}/${payload.isSolutionView}/${data.horizontalShift}/${data.verticalShift}/${data.quadraticLinearSlope}/${data.level}`} />;
    }
    validateExactLinearIntersection(id, data);
    const {spreadsheet} = config, solved = payload.isSolutionView;
    const sides = linearIntersectionSides(data);
    const {coarse, refinement} = exactIntersectionTrials(data);
    const number = equationNumber;
    return <ExerciseCard title={spreadsheet ? 'Solve by spreadsheet trials' : 'Solve by trials'}>
        <LinearEquationPremise sides={sides} />
        {spreadsheet && <p>Write formulas for B2 and C2 using the input in A2. Fill the formulas down their columns.</p>}
        <p>Try the whole-number inputs in order and compare the two sides. Where does their order reverse?
            Test the halfway input between those two trials and identify {spreadsheet ? 'the matching row' : 'the input where both sides agree'}.</p>
        <table className="mx-auto border-collapse bg-white font-mono text-base" aria-label={spreadsheet ? 'Spreadsheet cells for both sides' : 'Successive equation trials'}>
            <thead>
                {spreadsheet && <tr className="bg-slate-100"><td className={cell}/>{['A', 'B', 'C'].map(column =>
                    <th scope="col" className={cell} key={column}>{column}</th>)}</tr>}
                <tr className="bg-slate-100">{spreadsheet && <th className={cell} scope="row">1</th>}
                    <th className={cell} scope="col">x</th><th className={cell} scope="col">Left side</th><th className={cell} scope="col">Right side</th></tr>
            </thead>
            <tbody>{[...coarse, refinement].map((row, i) => {
                const refined = i === coarse.length;
                return <tr key={row.x} data-role={refined && solved ? 'matching-trial' : undefined}
                    className={refined && solved ? 'bg-emerald-100 font-semibold' : undefined}>
                    {spreadsheet && <th className={cell} scope="row">{i + 2}</th>}
                    <td className={cell}>{!refined || solved ? number(row.x) : blank}</td>
                    <td className={cell}>{solved ? number(row.f!) : blank}</td>
                    <td className={cell}>{solved ? number(row.g) : blank}</td>
                </tr>;
            })}</tbody>
        </table>
        {solved && <WorkedAnswer>
            {spreadsheet && <p data-role="spreadsheet-formulas">B2 <code>{sheetSideFormula(sides[0])}</code>
                <span className="mx-3">and</span>C2 <code>{sheetSideFormula(sides[1])}</code></p>}
            <p>The left side is smaller at <i>x</i> = {number(coarse[1]!.x)} and larger at <i>x</i> = {number(coarse[2]!.x)}.
                {spreadsheet ? ' Row 5 gives the halfway trial.' : ' Try the halfway input.'}</p>
            <p>At <strong><i>x</i> = {number(refinement.x)}</strong>, both sides equal {number(refinement.g)}.
                The sides have different slopes, so this is their only match.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const EquationTrials = withConfig(EquationTrialsViewSchema, EquationTrialsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EquationTrials payload={payload} />);
};
