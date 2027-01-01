import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumericalDataProblem} from '../../../../types/problem-guards/numerical-data.ts';
import type {NumericalDataProblem, NumericalRangeProof} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AttributeRecords, contextUnit, contextValue, occasionName, unitName} from '../data-context-format.tsx';
import {distributionArithmetic, observationValue} from '../numerical-distribution-format.tsx';
import {ContextualRangeSummaryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'contextual-range-summary';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

function RangeProof({data, proof}: {data: NumericalDataProblem; proof: NumericalRangeProof}) {
    const unit = contextUnit(data);
    const [max, min] = proof.subtraction.operands;
    const records = (ids: readonly string[]) => ids.map(id => {
        const row = data.records.find(record => record.id === id)!;
        return data.study.selection === 'distinct-units' ? unitName(data, row.unitId) : occasionName(data, row.occasionId);
    }).join(', ');
    return <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="range-proof">
        <h2 className="text-xl font-semibold">Ordered observations and range</h2>
        <p data-role="ordered-observations">{proof.orderedRecordIds.map(id => observationValue(data, id)).join(', ')} {unit}</p>
        <p>Least recorded value: {contextValue(min)} {unit}, at {records(proof.minimumRecordIds)}.</p>
        <p>Greatest recorded value: {contextValue(max)} {unit}, at {records(proof.maximumRecordIds)}.</p>
        <p className="font-semibold" data-role="range-equation">{distributionArithmetic(proof.subtraction)} {unit}</p>
        <p>{proof.subtraction.result.numerator === 0
            ? `All the observations have the same ${data.study.attribute.name}, so the observed spread is zero.`
            : `The greatest ${data.study.attribute.name} is ${contextValue(proof.subtraction.result)} ${unit} higher than the least in this collection.`}</p>
    </section>;
}

export function ContextualRangeSummaryCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    const proof = isNumericalDataProblem(data) && data.relations.find(relation => relation.kind === 'data-range');
    if (!proof) throw new ViewValidationError(VIEW_ID, 'Expected observed numerical records and a verified range proof.');
    return <main className="w-[720px] max-w-full space-y-3 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Describe the observed range</h1>
        <p>These observations come from {data.study.populationName}. The table shows {data.study.attribute.name}.</p>
        <AttributeRecords data={data} />
        {isSolutionView ? <RangeProof data={data} proof={proof} /> : <p>Put the observations in order. Identify the least and greatest values,
            calculate the range, and explain what both endpoints and the spread mean in this collection.</p>}
    </main>;
}

const View = withConfig(ContextualRangeSummaryViewSchema, ContextualRangeSummaryCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
