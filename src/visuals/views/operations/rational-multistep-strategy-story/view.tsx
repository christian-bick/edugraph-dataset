import {createRoot} from 'react-dom/client';
import {isRationalPropertyRelationProblem} from '../../../../types/problem-guards/rational-property-relation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExactNumericExpression, exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {propertyResultText, RationalPropertyWork} from '../rational-property-work.tsx';
import {RationalMultistepStrategyStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-multistep-strategy-story';

export function RationalMultistepStrategyStoryCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'original', 'rewrites', 'continuation']);
    if (!isRationalPropertyRelationProblem(data) || !data.continuation) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact running-score calculation and its final adjustment.');
    }

    const {adjustment, result} = data.continuation;
    const adjustmentText = exactNumericNotation(adjustment.notation).replace(/^-/, '');
    const pointUnit = Math.abs(adjustment.value.numerator) === adjustment.value.denominator ? 'point' : 'points';
    const change = adjustment.value.numerator < 0 ? 'loses' : 'earns';
    const resultUnit = Math.abs(result.numerator) === result.denominator ? 'point' : 'points';
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Find the final score</h1>
        <p className="mt-4">This expression gives a player’s running score in points before the last round.</p>
        <p className="mt-3 rounded-lg border border-slate-300 bg-white p-3 text-center text-2xl font-semibold tabular-nums"
            data-role="rational-property-expression"><ExactNumericExpression node={data.original.expression} /></p>
        <p className="mt-4">In the last round, the player {change} {adjustmentText} {pointUnit}.</p>
        <p className="mt-3">What is the final score? Choose and name a property that helps find the running score.
            Show an equivalent rewrite and use that result to finish the problem.</p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="rational-property-story-solution">
            <RationalPropertyWork data={data} />
            <p>Apply the change from the last round to the running score.</p>
            <p className="font-semibold" data-role="rational-property-final-value">
                {propertyResultText(data.original.finalValue, data)} + <ExactNumericExpression node={adjustment} atomic />
                {' = '}{propertyResultText(result, data)} {resultUnit}.
            </p>
        </section>}
    </main>;
}

export const RationalMultistepStrategyStory = withConfig(RationalMultistepStrategyStoryViewSchema, RationalMultistepStrategyStoryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalMultistepStrategyStory payload={payload} />);
        }
    };
}
