import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {oppositeSumText} from '../opposite-cancellation.ts';
import {formatSignedRational, isRationalOppositeRelation} from '../signed-meaning-helpers.ts';
import {OppositeQuantityStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'opposite-quantity-story';

export function OppositeQuantityStoryCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'axis', 'original', 'opposite', 'doubleOpposite', 'zeroFixedPoint', 'oppositePair', 'unequalSignedPair']);
    if (!isRationalOppositeRelation(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact opposite pair and a zero sum.');
    }

    const magnitude = formatSignedRational(data.oppositePair.commonMagnitude);
    const unit = magnitude === '1' ? 'meter' : 'meters';
    return <main className="w-[660px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Write a situation for the sum</h1>
        <p className="mt-4 rounded-lg border border-slate-300 bg-white p-3 text-center text-2xl font-semibold tabular-nums">
            {oppositeSumText(data)}
        </p>
        <p className="mt-4">Describe a situation that fits the sum. Include a unit and explain what the positive number, negative number, and zero represent.</p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="opposite-story-example">
            <p>A student walks {magnitude} {unit} east, then {magnitude} {unit} west. East is the positive direction, so the first move is {formatSignedRational(data.oppositePair.positive.value, true)} and the second is {formatSignedRational(data.oppositePair.negative.value)}.</p>
            <p>The student ends where they started. The combined change in position is 0 meters.</p>
        </section>}
    </main>;
}

export const OppositeQuantityStory = withConfig(OppositeQuantityStoryViewSchema, OppositeQuantityStoryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OppositeQuantityStory payload={payload} />);
        }
    };
}
