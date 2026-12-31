import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalResultReviewProblem} from '../../../../types/problem-guards/rational-problem-calculation.ts';
import type {RationalBinaryCalculationProblem, RationalResultReviewEvidence} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {RationalBinaryExpression} from '../rational-binary-presentation.tsx';
import {rationalCalculationValueText as numeral} from '../rational-calculation-display.ts';
import {type RationalResultReviewViewConfig, RationalResultReviewViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-result-review';

const settingDetails = {
    temperature: {
        unit: '°C',
        reference: 'the freezing point',
        limit: 'cold-storage limit',
        story: (start: string, change: string) => `A cooler starts at ${start} °C, then its temperature rises by ${change} °C.`
    },
    elevation: {
        unit: 'm',
        reference: 'sea level',
        limit: 'placement limit',
        story: (start: string, change: string) =>
            `A marker starts at ${start} m relative to sea level and is raised by ${change} m.`
    }
} as const;

const requiredRelationText: Record<RationalResultReviewEvidence['requiredRelation'], string> = {'at-or-below': 'at or below'};
const writtenOperand = ({notation}: RationalBinaryCalculationProblem['operands'][number]) =>
    exactNumericNotation(notation).replace(/^-/, '−');

export function RationalResultReviewCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: RationalResultReviewViewConfig;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'calculation', 'operands', 'resultReview']);
    if (!isRationalResultReviewProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a proposed exact sum, a zero reference and consistent verification evidence.');
    }
    const {resultReview: review} = data;
    const [start, change] = data.operands;
    const context = config.context ? settingDetails[data.context.kind] : null;
    const unit = context ? ` ${context.unit}` : '';
    const proposed = `${numeral(review.proposed)}${unit}`;
    const reference = `${numeral(review.reference)}${unit}`;
    const actual = `${numeral(data.calculation.finalValue)}${unit}`;
    const distance = `${numeral(review.distance)}${unit}`;
    const direction = review.comparison < 0 ? 'below' : 'above';
    const sign = review.comparison < 0 ? 'negative' : 'positive';
    const referenceName = context ? `${context.reference} (${reference})` : reference;
    const [larger, smaller] = review.magnitudes.map(numeral);

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-xl font-semibold">Check a proposed result</h1>
        <div className="mt-3 space-y-2" data-role="review-premise">
            {context ? <>
                <p>{context.story(writtenOperand(start), writtenOperand(change))}</p>
                <p>The {context.limit} requires a final value {requiredRelationText[review.requiredRelation]} {reference}.</p>
            </> : <>
                <p className="text-xl font-semibold" data-role="review-expression"><RationalBinaryExpression data={data} /></p>
                <p>Use {reference} as the reference.</p>
            </>}
            <p className="rounded-lg border border-slate-200 bg-white px-3 py-2" data-role="proposed-result">
                Proposed result <strong className="ml-1">{proposed}</strong>
            </p>
        </div>
        {isSolutionView
            ? <div data-role="review-solution" className="mt-4 space-y-2 rounded-lg border border-emerald-400 bg-emerald-50 p-4">
                {context && <p className="text-xl font-semibold" data-role="review-expression"><RationalBinaryExpression data={data} /></p>}
                <p>Subtract the smaller magnitude from the larger. {larger} − {smaller} = {numeral(review.distance)}.</p>
                <p>The addend with the larger magnitude is {sign}, so the exact sum is <strong>{actual}</strong>.
                    The proposed result is <strong>{review.correctProposal ? 'correct' : 'incorrect'}</strong>.</p>
                <p>The {sign} sign means the result is <strong>{distance}</strong> {direction} {referenceName}.
                    {context && (review.comparison < 0
                        ? ` It meets the ${context.limit}.`
                        : ` It exceeds the ${context.limit}.`)}
                </p>
            </div>
            : <p className="mt-4 font-medium">
                Recompute the result and decide whether the proposed value is correct.
                Explain the recomputed result’s sign and distance from {context?.reference ?? 'zero'} in words.
                {context && ` Give the result in ${context.unit} and decide whether it meets the ${context.limit}.`}
            </p>}
    </main>;
}

export const RationalResultReview = withConfig(RationalResultReviewViewSchema, RationalResultReviewCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<RationalResultReview payload={payload} />);
    };
}
