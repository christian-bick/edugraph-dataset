import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAlgebraCovariationProblem} from '../../../../types/problem-guards/algebra-covariation.ts';
import {hasDirectProportion} from '../../../../types/problem-guards/direct-proportion.ts';
import type {AlgebraCovariationProblem, CovariationValueWitness} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {covariationAxisLabel, CovariationEquation, covariationPointLabel, covariationQuantityName} from '../algebra-covariation-format.tsx';
import {CovariationGraph} from '../algebra-covariation-graph.tsx';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {ProportionalityConstantIdentificationViewSchema, type ProportionalityConstantIdentificationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'proportionality-constant-identification';
type Representation = NonNullable<ProportionalityConstantIdentificationViewConfig['representation']>;

function ProportionTable({data, highlightedRowId}: {data: AlgebraCovariationProblem; highlightedRowId: string | null}) {
    return <table className="w-full border-collapse bg-white text-center" data-role="proportionality-rate-table">
        <thead className="bg-slate-100"><tr>
            <th scope="col" className="border border-slate-300 p-3">{covariationAxisLabel(data.input)}</th>
            <th scope="col" className="border border-slate-300 p-3">{covariationAxisLabel(data.output)}</th>
        </tr></thead>
        <tbody>{data.table.map(({rowId, value}) =>
            <tr key={rowId} className={rowId === highlightedRowId ? 'bg-emerald-50 font-semibold' : undefined}>
                <td className="border border-slate-300 p-3">{exactNumericNotation(value.inputNotation)}</td>
                <td className="border border-slate-300 p-3">{exactNumericNotation(value.outputNotation)}</td>
            </tr>
        )}</tbody>
    </table>;
}

function ProportionStrip({data, comparison, isSolutionView}: {
    data: AlgebraCovariationProblem;
    comparison: CovariationValueWitness;
    isSolutionView: boolean;
}) {
    // The guarded input is an exact whole number of units. Each position renders one of its equal parts.
    const cells = Array.from({length: comparison.input.numerator}, (_, index) => index);
    return <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4" data-role="proportionality-rate-strip">
        <div>
            <p className="font-medium">{covariationQuantityName(data.input)} ({data.input.unit.name})</p>
            <div className="mt-1 flex overflow-hidden rounded border border-indigo-500">
                {cells.map(index => <div key={index}
                    className="flex-1 border-r border-indigo-500 bg-indigo-50 py-2 text-center last:border-r-0">1</div>)}
            </div>
        </div>
        <div>
            <p className="font-medium">{covariationQuantityName(data.output)} ({data.output.unit.name})</p>
            <div className="mt-1 flex overflow-hidden rounded border border-teal-600">
                {cells.map(index => <div key={index}
                    className="min-h-10 flex-1 border-r border-teal-600 bg-teal-50 py-2 text-center last:border-r-0">
                    {isSolutionView && exactNumericValue(data.equation.slope)}
                </div>)}
            </div>
            <div className="mt-1 border-x border-t border-slate-500 pt-1 text-center">
                {exactNumericNotation(comparison.outputNotation)} {data.output.unit.name} total
            </div>
        </div>
    </div>;
}

function ProportionalitySource({data, comparison, representation, highlightedRowId, isSolutionView, seed}: {
    data: AlgebraCovariationProblem;
    comparison: CovariationValueWitness;
    representation: Representation;
    highlightedRowId: string | null;
    isSolutionView: boolean;
    seed: number;
}) {
    switch (representation) {
        case 'table':
            return <ProportionTable data={data} highlightedRowId={highlightedRowId} />;
        case 'graph':
            return <CovariationGraph data={data} visible solutionGeometry={false} highlightedRowId={highlightedRowId} seed={seed} />;
        case 'equation':
            return <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
                <p>{covariationAxisLabel(data.input)}. {covariationAxisLabel(data.output)}.</p>
                <p className="text-xl"><CovariationEquation data={data} /></p>
            </div>;
        case 'strip':
            return <ProportionStrip data={data} comparison={comparison} isSolutionView={isSolutionView} />;
        case 'words':
            return <p className="rounded-lg border border-slate-200 bg-white p-4" data-role="proportionality-rate-verbal">
                The {covariationQuantityName(data.output)} is proportional to the {covariationQuantityName(data.input)}.
                When the {covariationQuantityName(data.input)} is {exactNumericNotation(comparison.inputNotation)} {data.input.unit.name},
                the {covariationQuantityName(data.output)} is {exactNumericNotation(comparison.outputNotation)} {data.output.unit.name}.
            </p>;
    }
}

export function ProportionalityConstantIdentificationCore({config, payload}: {
    config: ProportionalityConstantIdentificationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'input', 'output', 'context', 'table', 'graph', 'equation', 'lawProof', 'directProportion']);
    if (!isAlgebraCovariationProblem(data) || !hasDirectProportion(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a direct proportion with its origin, input-one and comparison values.');
    }
    const {representation} = config;
    if (!representation) {
        throw new ViewValidationError(VIEW_ID, 'A source representation is required to identify the constant of proportionality.');
    }

    const {unitRowId, comparisonRowId} = data.directProportion;
    const unitRow = data.table.find(({rowId}) => rowId === unitRowId)!;
    const comparison = data.table.find(({rowId}) => rowId === comparisonRowId)!.value;
    const rate = exactNumericValue(data.equation.slope);
    const calculation = `${exactNumericNotation(comparison.outputNotation)} ÷ ${exactNumericNotation(comparison.inputNotation)} = ${rate}`;
    const {isSolutionView, seed} = payload;

    return <main className="w-[800px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-slate-900">
        <h1 className="text-xl font-semibold">Find the constant of proportionality</h1>
        <p className="mt-3">In <i>{data.output.symbol}</i> = <i>k{data.input.symbol}</i>, what is the value of <i>k</i>?
            Give the rate in output units per input unit.</p>
        <div className="mt-4"><ProportionalitySource data={data} comparison={comparison} representation={representation}
            highlightedRowId={isSolutionView ? unitRowId : null} isSolutionView={isSolutionView} seed={seed} /></div>
        {isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="proportionality-constant">
            {representation === 'table' && <p>In the row where <i>{data.input.symbol}</i> is 1,
                {' '}<i>{data.output.symbol}</i> is {exactNumericNotation(unitRow.value.outputNotation)}.</p>}
            {representation === 'graph' && <p>
                At {covariationPointLabel(data, unitRowId)} the coordinates are (1, {exactNumericNotation(unitRow.value.outputNotation)}).
                The second coordinate gives the output when the input is 1.
            </p>}
            {representation === 'equation' && <p>The multiplier of <i>{data.input.symbol}</i> is {rate}.</p>}
            {representation === 'strip' && <p>Divide the total output by the number of equal input units. {calculation}</p>}
            {representation === 'words' && <p>Divide the stated output by the corresponding input. {calculation}</p>}
            <p className="font-semibold"><i>k</i> = {rate} {data.context.rateUnit.name}</p>
        </section>}
    </main>;
}

export const ProportionalityConstantIdentification = withConfig(
    ProportionalityConstantIdentificationViewSchema, ProportionalityConstantIdentificationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ProportionalityConstantIdentification payload={payload} />);
        }
    };
}
