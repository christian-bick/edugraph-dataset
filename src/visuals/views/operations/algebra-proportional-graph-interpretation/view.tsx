import {createRoot} from 'react-dom/client';
import {isAlgebraCovariationProblem} from '../../../../types/problem-guards/algebra-covariation.ts';
import {hasDirectProportion} from '../../../../types/problem-guards/direct-proportion.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {AlgebraCovariationProblem, AlgebraicNotation, AlgebraicScalar, CovariationValueWitness} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {covariationPointLabel} from '../algebra-covariation-format.tsx';
import {CovariationGraph} from '../algebra-covariation-graph.tsx';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {AlgebraProportionalGraphInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-proportional-graph-interpretation';

const situations = {
    'constant-speed': 'An object travels at a steady speed. The graph shows the distance traveled since it began moving.',
    'rental-charge': 'A customer rents equipment. The graph shows how the rental cost depends on the time the equipment is rented.',
    'item-purchase': 'A shopper buys identical items. The graph shows how the total cost depends on the number bought.',
    'constant-production': 'A machine produces material at a steady rate. The graph shows the length produced as the machine runs.'
} satisfies Record<AlgebraCovariationProblem['context']['kind'], string>;

const singularUnits: Readonly<Record<string, string>> = {hours: 'hour', items: 'item', meters: 'meter', dollars: 'dollar'};

function measuredAmount(value: AlgebraicScalar, notation: AlgebraicNotation, unit: string): string {
    const unitLabel = value.numerator === 1 && value.denominator === 1 ? singularUnits[unit] ?? `(${unit})` : unit;
    return `${exactNumericNotation(notation)} ${unitLabel}`;
}

function pointMeaning(data: AlgebraCovariationProblem, value: CovariationValueWitness): string {
    const input = measuredAmount(value.input, value.inputNotation, data.input.unit.name);
    const output = measuredAmount(value.output, value.outputNotation, data.output.unit.name);
    switch (data.context.kind) {
        case 'constant-speed': return `After ${input}, the object has traveled ${output}.`;
        case 'rental-charge': return `Renting the equipment for ${input} costs ${output}.`;
        case 'item-purchase': return `Buying ${input} costs ${output}.`;
        case 'constant-production': return `After ${input}, the machine has produced ${output} of material.`;
    }
}

export function AlgebraProportionalGraphInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'input', 'output', 'context', 'table', 'graph', 'equation', 'lawProof', 'domainImage', 'directProportion']);
    if (!isAlgebraCovariationProblem(data) || !hasDirectProportion(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a direct proportion with checked origin, unit-rate and other points.');
    }

    const {originRowId, unitRowId, comparisonRowId} = data.directProportion;
    const focusRows = [originRowId, unitRowId, comparisonRowId].map(rowId => data.table.find(row => row.rowId === rowId)!);
    const domain = data.input.domain;
    const solved = payload.isSolutionView;
    return <main className="w-[760px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-slate-900">
        <h1 className="text-xl font-semibold">Explain points on a proportional graph</h1>
        <p data-role="proportional-graph-situation">{situations[data.context.kind]}</p>
        <p className="text-sm">The allowed inputs are {domain.kind === 'integer' ? 'whole numbers' : 'values'} from {exactNumericValue(domain.minimum)}
            {' '}to {exactNumericValue(domain.maximum)} {data.input.unit.name}, inclusive.</p>
        <CovariationGraph data={data} visible solutionGeometry={false} highlightedRowId={null} seed={payload.seed} />
        {solved ? <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="proportional-graph-explanations">
            <p>The first coordinate is the input. The second coordinate is the corresponding output.</p>
            <ul className="space-y-2">
                {focusRows.map(({rowId, value}) => <li key={rowId} data-role="proportional-graph-point-meaning">
                    <strong>{covariationPointLabel(data, rowId)} ({exactNumericNotation(value.inputNotation)}, {exactNumericNotation(value.outputNotation)})</strong>
                    {' '}{pointMeaning(data, value)}
                    {rowId === unitRowId && <> The input is one unit, so the rate is <strong>{exactNumericValue(data.equation.slope)} {data.context.rateUnit.name}</strong>.</>}
                </li>)}
            </ul>
        </section> : <p>
            For each labeled point, read its coordinates in order and write a sentence explaining what both numbers mean in the situation.
            Include units. What does the point with input 1 tell you about the rate?
        </p>}
    </main>;
}

export const AlgebraProportionalGraphInterpretation = withConfig(
    AlgebraProportionalGraphInterpretationViewSchema, AlgebraProportionalGraphInterpretationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraProportionalGraphInterpretation payload={payload} />);
    };
}
