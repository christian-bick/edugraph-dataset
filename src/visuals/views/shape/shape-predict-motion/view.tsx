import {createRoot} from 'react-dom/client';
import type {PlaneGridMotionProblem} from '../../../../types/problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneGridDiagram, validatePlaneGridMotion} from '../plane-grid-motion-view.tsx';
import {type ShapePredictMotionViewConfig, ShapePredictMotionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-predict-motion';
const letters = ['A', 'B', 'C'] as const;
const orders = [
    ['reflection', 'rotation', 'translation'], ['reflection', 'translation', 'rotation'],
    ['rotation', 'reflection', 'translation'], ['translation', 'reflection', 'rotation'],
    ['rotation', 'translation', 'reflection'], ['translation', 'rotation', 'reflection']
] as const;

function instruction(data: PlaneGridMotionProblem): string {
    switch (data.motion) {
        case 'reflection': return 'Flip the figure across the dashed mirror line.';
        case 'rotation': return `Turn the figure a quarter-turn ${data.rotation.quarterTurns === 3 ? 'clockwise' : 'counterclockwise'} about the marked point.`;
        case 'translation': return 'Follow the arrow to slide the figure.';
    }
}

const reasons = {
    reflection: 'Each corner lands the same distance from the mirror line on the other side.',
    rotation: 'Each corner makes the specified quarter-turn and stays the same distance from the marked point.',
    translation: 'Each corner moves the same distance in the direction of the arrow.'
} as const;

export function ShapePredictMotionCore({payload}: {
    config: ShapePredictMotionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validatePlaneGridMotion(VIEW_ID, data);
    const order = orders[(seed >>> 0) % orders.length]!;
    const answer = letters[order.indexOf(data.motion)];

    return (
        <main className="w-[850px] max-w-full space-y-3 rounded-2xl bg-white p-5 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">Which image matches the movement?</h1>
            <div className="mx-auto flex max-w-[560px] flex-wrap items-center justify-center gap-4">
                <div className="w-[218px] max-w-full rounded-lg border border-slate-300 p-2">
                    <PlaneGridDiagram data={data} label="Original figure with the specified movement"
                        outlines={[{role: 'source', polygon: data.source}]} cue={data.motion} />
                </div>
                <p className="max-w-[260px] text-lg font-semibold leading-relaxed">{instruction(data)}</p>
            </div>
            <div className="mx-auto grid max-w-[744px] gap-3 min-[650px]:grid-cols-3">
                {order.map((motion, index) => {
                    const selected = isSolutionView && motion === data.motion;
                    const letter = letters[index]!;
                    return (
                        <section key={motion} data-option={letter} data-selected={selected || undefined}
                            className={selected
                                ? 'mx-auto w-full max-w-[240px] rounded-xl border-2 border-emerald-500 bg-emerald-50 p-2'
                                : 'mx-auto w-full max-w-[240px] rounded-xl border-2 border-slate-200 bg-slate-50 p-2'}>
                            <h2 className="mb-1 px-1 font-bold">{letter}{selected && ' · Match'}</h2>
                            <PlaneGridDiagram data={data} label={`Option ${letter}`}
                                outlines={[{role: selected ? 'answer' : 'candidate', polygon: data.images[motion]}]}
                                cue={data.motion === 'reflection' ? 'reflection' : undefined} />
                        </section>
                    );
                })}
            </div>
            {isSolutionView && (
                <p className="mx-auto max-w-[744px] rounded-lg bg-emerald-50 p-3 font-semibold" data-role="movement-explanation">
                    {answer} matches. {reasons[data.motion]}
                </p>
            )}
        </main>
    );
}

export const ShapePredictMotion = withConfig(ShapePredictMotionViewSchema, ShapePredictMotionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapePredictMotion payload={payload} />);
    };
}
