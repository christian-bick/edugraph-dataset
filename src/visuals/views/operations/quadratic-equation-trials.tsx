import type {PolynomialSide} from '../../../types/equation-method-problems.ts';
import type {FunctionComparison} from '../../../types/function-intersection-problems.ts';
import {exactQuadraticTrials, quadraticIntersectionSides,
    type ExactQuadraticIntersectionProblem} from '../../../types/problem-guards/quadratic-function-intersections.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {polynomialInputText} from './equation-polynomial-input.ts';
import {equationNumber as number} from './linear-equation-method-rendering.tsx';
import {PolynomialEquationPremise, QuadraticSubstitution} from './quadratic-equation-method-rendering.tsx';

type TrialGroup = Readonly<{coarse: readonly FunctionComparison[]; refinement: FunctionComparison}>;
type FormulaPair = readonly [PolynomialSide, PolynomialSide];
const cell = 'border border-slate-300 px-3 py-1 text-center';
const heading = 'bg-slate-100 font-semibold text-slate-700';
const blank = <span className="inline-block w-10 border-b border-slate-400" aria-label="Blank entry">&nbsp;</span>;
const formulaField = 'min-h-8 rounded border border-indigo-400 px-1.5 py-1 font-mono text-sm';

function displayInput(numberValue: number) {
    return number(Number(numberValue.toFixed(7)));
}

function interval(group: TrialGroup) {
    return `[${number(group.coarse[0]!.x)}, ${number(group.coarse.at(-1)!.x)}]`;
}

function TrialTable({groups, solved}: {groups: readonly TrialGroup[]; solved: boolean}) {
    return <table className="mx-auto border-collapse font-mono text-base" aria-label="Successive trials for both sides">
        <thead><tr className={heading}>{['Search interval', 'x', 'Left side', 'Right side'].map(title =>
            <th className={cell} key={title} scope="col">{title}</th>)}</tr></thead>
        <tbody>{groups.flatMap((group, groupIndex) => [...group.coarse, group.refinement].map((row, i) => {
            const refined = i === group.coarse.length;
            return <tr key={`${groupIndex}/${i}`} className={solved && refined ? 'bg-emerald-100' : undefined}
                data-role={solved && refined ? 'matching-quadratic-trial' : undefined}>
                {i === 0 && <th className={cell} scope="rowgroup" rowSpan={group.coarse.length + 1}>{interval(group)}</th>}
                <td className={cell}>{!refined || solved ? number(row.x) : blank}</td>
                <td className={cell}>{solved ? number(row.f!) : blank}</td><td className={cell}>{solved ? number(row.g) : blank}</td>
            </tr>;
        }))}</tbody>
    </table>;
}

function QuadraticTrialWorksheet({groups, sides, solved}: {groups: readonly TrialGroup[]; sides: FormulaPair; solved: boolean}) {
    return <section className="overflow-hidden rounded-lg border border-slate-300" data-role="quadratic-trial-worksheet">
        <dl className="grid gap-2 border-b border-slate-300 bg-slate-50 p-2 sm:grid-cols-2">
            {['B2 · Left side formula', 'C2 · Right side formula'].map((label, index) => <div key={label}>
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className={formulaField}>{solved ? polynomialInputText(sides[index]!, 'A2') : '—'}</dd>
            </div>)}
        </dl>
        <table className="w-full border-collapse font-mono text-sm" aria-label="Spreadsheet of trial inputs and side formulas">
            <thead>
                <tr className={heading}><td className={cell} /><td className={cell} />
                    {['A', 'B', 'C'].map(column => <th scope="col" className={cell} key={column}>{column}</th>)}</tr>
                <tr className={heading}><th scope="row" className={cell}>1</th><th scope="col" className={cell}>Search interval</th>
                    <th scope="col" className={cell}>x</th><th scope="col" className={cell}>Left side</th><th scope="col" className={cell}>Right side</th></tr>
            </thead>
            <tbody>{groups.flatMap((group, groupIndex) => [...group.coarse, group.refinement].map((row, i) => {
                const refined = i === group.coarse.length, rowId = 2 + groupIndex * (group.coarse.length + 1) + i;
                const equal = solved && row.f === row.g;
                return <tr key={rowId} className={equal ? 'bg-emerald-100' : undefined}
                    data-role={equal ? 'matching-quadratic-trial' : undefined}>
                    <th scope="row" className={`${cell} ${heading}`}>{rowId}</th>
                    {i === 0 && <th scope="rowgroup" className={cell} rowSpan={group.coarse.length + 1}>{interval(group)}</th>}
                    <td className={cell}>{!refined || solved ? number(row.x) : blank}</td>
                    <td className={cell} data-cell={`B${rowId}`}>{solved ? displayInput(row.f!) : '—'}</td>
                    <td className={cell} data-cell={`C${rowId}`}>{solved ? displayInput(row.g) : '—'}</td>
                </tr>;
            }))}</tbody>
        </table>
    </section>;
}

export function QuadraticEquationTrials({data, spreadsheet, solved}: {data: ExactQuadraticIntersectionProblem; spreadsheet: boolean; solved: boolean}) {
    const sides = quadraticIntersectionSides(data), groups = exactQuadraticTrials(data);
    return <ExerciseCard title={spreadsheet ? 'Solve the quadratic by spreadsheet trials' : 'Solve the quadratic by trials'}>
        <PolynomialEquationPremise sides={sides} />
        <p>In each search interval, compare the sides at the listed whole-number inputs.
            Refine with a half-unit trial where the gap is smallest or the order changes. Identify every match.</p>
        {spreadsheet ? <>
            <p>Write expanded formulas using A2, with A2^2 for its square, then fill them down.
                Record one refined input per interval.</p>
            <QuadraticTrialWorksheet groups={groups} sides={sides} solved={solved} />
        </> : <TrialTable groups={groups} solved={solved} />}
        {solved && <WorkedAnswer>
            {groups.map((group, index) => <div key={index}>
                <p>In {interval(group)}, the half-unit trial at <strong><i>x</i> = {number(group.refinement.x)}</strong> gives equality
                    {spreadsheet ? ` in row ${5 + index * 4}.` : '.'}</p>
                <QuadraticSubstitution sides={sides} x={group.refinement.x} y={group.refinement.g} />
            </div>)}
            <p>{data.roots.length === 2
                ? 'The difference of the two sides is a nonzero quadratic, so these two matches exhaust its solutions.'
                : 'The gap is zero once. Away from this input the parabola stays above the line, so the trial locates a tangency.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
