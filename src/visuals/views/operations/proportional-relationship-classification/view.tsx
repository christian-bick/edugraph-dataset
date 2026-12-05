import {createRoot} from 'react-dom/client';
import {isProportionalityClassificationProblem} from '../../../../types/problem-guards/proportionality-classification.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ProportionalityCandidateProblem, RationalCoordinatePoint} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {covariationAxisLabel, CovariationEquation} from '../algebra-covariation-format.tsx';
import {CovariationGraph} from '../algebra-covariation-graph.tsx';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {ProportionalRelationshipClassificationViewSchema, type ProportionalRelationshipClassificationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'proportional-relationship-classification';

function NonlinearGraph({data}: {data: ProportionalityCandidateProblem}) {
    const {axes, table, curve} = data;
    const xLabels = axes.x.tickNotations.map(exactNumericNotation);
    const yLabels = axes.y.tickNotations.map(exactNumericNotation);
    const left = Math.max(54, 18 + Math.max(...yLabels.map(label => label.length)) * 8);
    const top = 29;
    const width = Math.max(460, (xLabels.length - 1) * (18 + Math.max(...xLabels.map(label => label.length)) * 8));
    const height = Math.max(275, (yLabels.length - 1) * 28);
    const right = left + width;
    const bottom = top + height;
    const x = (tick: number) => left + tick * width / (xLabels.length - 1);
    const y = (tick: number) => bottom - tick * height / (yLabels.length - 1);
    const originX = x(axes.x.zeroIndex);
    const originY = y(axes.y.zeroIndex);
    const pixel = (point: RationalCoordinatePoint) => `${x(point.x.tickIndex)} ${y(point.y.tickIndex)}`;
    return <svg viewBox={`0 0 ${right + 33} ${bottom + 35}`}
        className="mt-4 w-full rounded-lg border border-slate-200 bg-white"
        role="img" aria-label="Cartesian graph of corresponding x and y values" data-role="proportionality-graph">
        {xLabels.map((_, tick) =>
            <line key={`x-grid-${tick}`} x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} stroke="#e2e8f0" />)}
        {yLabels.map((_, tick) =>
            <line key={`y-grid-${tick}`} x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#e2e8f0" />)}
        <line x1={left - 4} x2={right + 8} y1={originY} y2={originY} stroke="#334155" strokeWidth="2" />
        <line x1={originX} x2={originX} y1={bottom + 4} y2={top - 8} stroke="#334155" strokeWidth="2" />
        <text x={right + 16} y={originY + 5} fill="#0f172a" fontSize="16" fontStyle="italic">x</text>
        <text x={originX + 9} y={top - 11} fill="#0f172a" fontSize="16" fontStyle="italic">y</text>
        {xLabels.map((label, tick) => <g key={`x-tick-${tick}`}>
            <line x1={x(tick)} x2={x(tick)} y1={originY - 4} y2={originY + 4} stroke="#334155" />
            <text x={x(tick)} y={originY + 22} textAnchor="middle" fill="#334155" fontSize="14">{label}</text>
        </g>)}
        {yLabels.map((label, tick) => <g key={`y-tick-${tick}`}>
            <line x1={originX - 4} x2={originX + 4} y1={y(tick)} y2={y(tick)} stroke="#334155" />
            {tick !== axes.y.zeroIndex && <text x={originX - 10} y={y(tick) + 5} textAnchor="end"
                fill="#334155" fontSize="14">{label}</text>}
        </g>)}
        <path d={`M ${pixel(curve.start)} Q ${pixel(curve.control)} ${pixel(curve.end)}`}
            stroke="#3730a3" strokeWidth="3" fill="none" data-role="proportionality-curve" />
        {table.map(({rowId, point}) => <circle key={rowId} cx={x(point.x.tickIndex)} cy={y(point.y.tickIndex)}
            r="4.5" fill="#3730a3" stroke="white" strokeWidth="1.5" />)}
    </svg>;
}

export function ProportionalRelationshipClassificationCore({config, payload}: {
    config: ProportionalRelationshipClassificationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'table', 'proportionClassification']);
    if (!isProportionalityClassificationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a complete relationship with exact checks of two nonzero inputs.');
    }
    if (config.representation !== 'table' && config.representation !== 'graph') {
        throw new ViewValidationError(VIEW_ID, 'The question requires a table or a Cartesian graph.');
    }

    const {proportionClassification: evidence} = data;
    const rows = data.kind === 'algebra-covariation'
        ? data.table.map(({rowId, value}) => ({
            rowId, input: exactNumericNotation(value.inputNotation), output: exactNumericNotation(value.outputNotation)
        }))
        : data.table.map(({rowId, point}) => ({
            rowId, input: exactNumericNotation(point.x.notation), output: exactNumericNotation(point.y.notation)
        }));
    const inputSymbol = data.kind === 'algebra-covariation' ? data.input.symbol : 'x';
    const outputSymbol = data.kind === 'algebra-covariation' ? data.output.symbol : 'y';
    const inputLabel = data.kind === 'algebra-covariation' ? covariationAxisLabel(data.input) : inputSymbol;
    const outputLabel = data.kind === 'algebra-covariation' ? covariationAxisLabel(data.output) : outputSymbol;
    const usesGraph = config.representation === 'graph';
    const proportional = evidence.kind === 'constant-ratio';

    return <main className="w-[800px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-900">
        <h1 className="text-xl font-semibold">Is the relationship proportional?</h1>
        <p className="mt-3">Decide whether the relationship has the form <i>{outputSymbol}</i> = <i>k{inputSymbol}</i> for one constant <i>k</i>.</p>
        <p className="mt-1">{usesGraph
            ? 'Use the graph and explain what its shape and position show.'
            : 'Use the values in the table and explain how their ratios support your decision.'}</p>
        {usesGraph ? data.kind === 'algebra-covariation'
            ? <CovariationGraph data={data} visible solutionGeometry={false} highlightedRowId={null} seed={payload.seed} />
            : <NonlinearGraph data={data} />
            : <table className="mt-4 w-full border-collapse bg-white text-center" data-role="proportionality-table">
                <thead className="bg-slate-100"><tr>
                    <th scope="col" className="border border-slate-300 p-3">{inputLabel}</th>
                    <th scope="col" className="border border-slate-300 p-3">{outputLabel}</th>
                </tr></thead>
                <tbody>{rows.map(row => <tr key={row.rowId}>
                    <td className="border border-slate-300 p-3">{row.input}</td>
                    <td className="border border-slate-300 p-3">{row.output}</td>
                </tr>)}</tbody>
            </table>}
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="proportionality-decision">
            <p className="font-semibold">{proportional ? 'Proportional' : 'Nonproportional'}</p>
            {usesGraph && <p>{data.kind === 'nonlinear-proportionality-candidate'
                ? 'The curve passes through the origin, but it bends instead of following a straight line.'
                : proportional ? 'The plotted relationship follows a straight line through the origin.'
                    : `The line meets the vertical axis at ${exactNumericValue(data.equation.intercept)} instead of zero.`}</p>}
            <div className="flex flex-wrap gap-x-6 gap-y-1">
                {evidence.ratioChecks.map(({rowId, ratio}) => {
                    // The shared guard has verified that each row exists and has a nonzero input.
                    const row = rows.find(candidate => candidate.rowId === rowId)!;
                    return <p key={rowId} data-role="proportionality-ratio-check">{row.output} ÷ {row.input} = {exactNumericValue(ratio)}</p>;
                })}
            </div>
            <p>{proportional ? 'The relationship has a constant output-to-input ratio.'
                : 'The different output-to-input ratios rule out a single constant of proportionality.'}</p>
            {data.kind === 'algebra-covariation' && <CovariationEquation data={data} />}
        </section>}
    </main>;
}

export const ProportionalRelationshipClassification = withConfig(
    ProportionalRelationshipClassificationViewSchema, ProportionalRelationshipClassificationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ProportionalRelationshipClassification payload={payload} />);
        }
    };
}
