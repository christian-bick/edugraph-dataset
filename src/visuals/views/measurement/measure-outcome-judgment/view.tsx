import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasurementDecisionCard, measurementSourcePresentation, sourceValue, validateMeasurementSource} from '../measurement-source-presentation.tsx';
import {MeasureOutcomeJudgmentViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-outcome-judgment';

export function MeasureOutcomeJudgmentCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateMeasurementSource(VIEW_ID, data);
    const words = measurementSourcePresentation(data);
    const {totalHundredths, limitHundredths, withinLimit, proposedWithinLimit} = data.outcome;
    const components = words.objects.map(({primary}) => sourceValue(primary, data.unit)).join(' + ');
    const total = sourceValue(totalHundredths, data.unit);
    const limit = sourceValue(limitHundredths, data.unit);
    const comparison = totalHundredths === limitHundredths ? '=' : withinLimit ? '<' : '>';
    return <MeasurementDecisionCard title="Judge the reported conclusion">
        <p>{words.purpose}</p>
        <dl className="grid gap-x-3 gap-y-1 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-base sm:grid-cols-[10rem_1fr]"
            data-role="recorded-outcome">
            <dt className="font-semibold">{words.claimLabel}</dt><dd>{components} = {total}</dd>
            <dt className="font-semibold">{words.limitLabel}</dt><dd>At most {limit}.</dd>
        </dl>
        <p className="rounded-lg border border-slate-200 bg-white p-3 text-base" data-role="proposed-outcome">
            <strong>Reported conclusion</strong> {proposedWithinLimit ? words.positiveClaim : words.negativeClaim}
        </p>
        {isSolutionView ? <section className="space-y-1 rounded-lg border border-emerald-400 bg-emerald-50 p-3 text-base" data-role="outcome-solution">
            <p className="font-semibold">
                {withinLimit === proposedWithinLimit ? 'The reported conclusion follows.' : 'The reported conclusion is incorrect.'}
            </p>
            <p>{total} {comparison} {limit}. {withinLimit ? words.positiveClaim : words.negativeClaim}</p>
            {comparison === '=' && <p>“At most” includes a result equal to the limit.</p>}
        </section> : <p>Does the reported conclusion follow? Compare the computed measurement with the limit and explain your decision in context.</p>}
    </MeasurementDecisionCard>;
}

export const MeasureOutcomeJudgment = withConfig(MeasureOutcomeJudgmentViewSchema, MeasureOutcomeJudgmentCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureOutcomeJudgment payload={payload} />);
    };
}
