import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isComparativeSamplesProblem} from '../../../../types/problem-guards/comparative-samples.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AlignedSampleDotPlots, ComparisonCard, comparisonPresentation, ComparisonSummaries} from '../comparative-samples-view.tsx';
import {distributionArithmetic, distributionValue} from '../numerical-distribution-format.tsx';
import {DistributionOverlapViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'distribution-overlap';

export function DistributionOverlapCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'groups', 'statistics', 'centerDifference', 'gapInSpreads', 'commonSpread']);
    if (!isComparativeSamplesProblem(data) || data.profile !== 'spread-scaled-overlap') {
        throw new ViewValidationError(VIEW_ID, 'Expected aligned distributions with a checked center gap and common positive spread.');
    }
    const {center, spread, unit} = comparisonPresentation(data);
    const shared = data.sharedRecordedValues.map(distributionValue);
    return <ComparisonCard title="Compare two distributions">
        <AlignedSampleDotPlots data={data} />
        <ComparisonSummaries data={data} />
        {payload.isSolutionView ? <div className="space-y-2 rounded-xl bg-emerald-50 p-4" data-role="overlap-explanation">
            <p data-role="center-gap">{distributionArithmetic(data.centerDifference)} {unit} apart</p>
            <p data-role="spread-scaled-gap">{distributionArithmetic(data.gapInSpreads)}. The centers are {distributionValue(data.gapInSpreads.result)}
                {' '}times the common {spread} apart.</p>
            <p>{shared.length === 0 ? 'The two groups occupy separate parts of the scale.' : shared.length === 1
                ? `The groups share only one recorded value, ${shared[0]} ${unit}.`
                : `Both groups have dots at ${shared.join(', ')} ${unit}.`}</p>
        </div> : <div className="space-y-1">
            <p>Find the difference between the {center}s. Divide that gap by the common {spread} to express it in spread units.</p>
            <p>How much do the plotted distributions overlap? Use the dots on the shared scale to explain.</p>
        </div>}
    </ComparisonCard>;
}

export const DistributionOverlap = withConfig(DistributionOverlapViewSchema, DistributionOverlapCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<DistributionOverlap payload={payload} />);
    };
}
