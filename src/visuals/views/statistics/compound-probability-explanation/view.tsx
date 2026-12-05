import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuotientFraction, quotientValueText} from '../../numbers/quotient-fraction.tsx';
import {compoundEventDescription, compoundEventRule, CompoundExperiment, CompoundOutcomeGrid} from '../compound-outcome-grid.tsx';
import {CompoundProbabilityExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-probability-explanation';

export function CompoundProbabilityExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'evidence', 'probability']);
    if (!isCompoundChanceProblem(data) || data.profile !== 'probability') {
        throw new ViewValidationError(VIEW_ID, 'Expected a finite uniform sample space, event and exact probability.');
    }

    const {evidence, probability} = data;
    return <main className="w-[740px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Explain the event probability</h1>
        <p className="mt-4"><CompoundExperiment evidence={evidence} /> Each outcome shown is equally likely.</p>
        <p className="mt-2"><strong>Event:</strong> {compoundEventDescription(evidence)}</p>
        <p className="mt-2">What is the exact probability? Explain why dividing the favorable count by the total count works here.</p>
        <CompoundOutcomeGrid evidence={evidence} reveal={payload.isSolutionView} />
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4" data-role="compound-probability-solution">
            <p>{compoundEventRule(evidence)}</p>
            <p>Every outcome has the same chance, so each favorable outcome contributes one equal share of the total chance.</p>
            <p className="flex flex-wrap items-center gap-2 font-semibold" data-role="compound-probability-counts">
                Probability = <QuotientFraction numerator={evidence.matchingIndices.length} denominator={evidence.outcomes.length} />
                <span>= {quotientValueText(probability)}</span>
            </p>
        </section>}
    </main>;
}

export const CompoundProbabilityExplanation = withConfig(CompoundProbabilityExplanationViewSchema, CompoundProbabilityExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<CompoundProbabilityExplanation payload={payload} />);
        }
    };
}
