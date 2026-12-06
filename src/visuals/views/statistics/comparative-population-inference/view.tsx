import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {comparativeStatistics, isComparativeSamplesProblem} from '../../../../types/problem-guards/comparative-samples.ts';
import type {IndependentPopulationComparisonProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ComparisonCard, comparisonPresentation, ComparisonSummaries} from '../comparative-samples-view.tsx';
import {distributionValue} from '../numerical-distribution-format.tsx';
import {ComparativePopulationInferenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'comparative-population-inference';

function SamplingEvidence({data}: {data: IndependentPopulationComparisonProblem}) {
    return <section className="space-y-2" data-role="simple-random-sample-evidence">
        <p>For each group, put one labeled slip for every member in a bag. Mix each bag and draw slips without putting them back.</p>
        <ul className="ml-5 list-disc">
            {data.groups.map((group, index) => <li key={group.study.id}>
                <strong>{group.study.populationName}</strong> · {data.sampling[index].drawUnitIds.length} drawn at random from {data.sampling[index].frame.length} members
            </li>)}
        </ul>
    </section>;
}

function PopulationComparisonWork({data}: {data: IndependentPopulationComparisonProblem}) {
    const {center, spread, unit, attribute} = comparisonPresentation(data);
    const [left, right] = data.groups.map(group => comparativeStatistics(group, data.statistics));
    const first = data.groups[0].study.populationName;
    const second = data.groups[1].study.populationName;
    const higherCenter = data.centerOrder < 0 ? second : first;
    const higherSpread = data.spreadOrder < 0 ? second : first;
    const smallerThanBothSpreads = data.gapToSpreadOrders.every(order => order < 0);
    const atLeastBothSpreads = data.gapToSpreadOrders.every(order => order >= 0);
    const variation = smallerThanBothSpreads ? 'The center gap is smaller than both sample spreads.'
        : atLeastBothSpreads ? 'The center gap is at least as large as both sample spreads.'
            : 'The gap between centers is smaller than the larger sample spread.';
    const conclusion = atLeastBothSpreads && data.centerOrder !== 0
        ? `The samples suggest that ${attribute.toLowerCase()} tends to be higher for ${higherCenter}.`
        : 'There is no clear evidence from these samples that either population tends to have larger values.';
    return <section className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="population-conclusion">
        <p>The sample {center}s are {distributionValue(left.center)} and {distributionValue(right.center)} {unit}, respectively.
            {data.centerOrder === 0 ? ' They are equal.' : ` The sample from ${higherCenter} has the higher center.`}</p>
        <p>The sample {spread}s are {distributionValue(left.spread)} and {distributionValue(right.spread)} {unit}, respectively.
            {data.spreadOrder === 0 ? ' The two samples have the same spread.' : ` The sample from ${higherSpread} is more variable by this measure.`}</p>
        <p>{data.centerOrder === 0 ? 'The equal sample centers give no clear direction for which population tends to have larger values.'
            : `${variation} ${conclusion}`}
            {' '}The samples were drawn at random, so they give evidence about their full groups. Another draw can give different results.</p>
    </section>;
}

export function ComparativePopulationInferenceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'groups', 'statistics', 'sampling']);
    if (!isComparativeSamplesProblem(data) || data.profile !== 'independent-population-samples') {
        throw new ViewValidationError(VIEW_ID, 'Expected two named populations and independent simple random samples with checked summaries.');
    }
    const {attribute, center, spread} = comparisonPresentation(data);
    return <ComparisonCard title="Compare two populations">
        <SamplingEvidence data={data} />
        <p>The table summarizes {attribute.toLowerCase()} for the selected members.</p>
        <ComparisonSummaries data={data} />
        {payload.isSolutionView ? <PopulationComparisonWork data={data} />
            : <p>Which population, if either, tends to have larger values? Use both sample {center}s and both {spread}s to support your inference.</p>}
    </ComparisonCard>;
}

export const ComparativePopulationInference = withConfig(ComparativePopulationInferenceViewSchema, ComparativePopulationInferenceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ComparativePopulationInference payload={payload} />);
    };
}
