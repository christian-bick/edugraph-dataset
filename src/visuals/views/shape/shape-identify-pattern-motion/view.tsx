import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MotifExercise, motifMotionNames, OrnamentStrip, validateMotifTransformation} from '../motif-transformation-view.tsx';
import {type ShapeIdentifyPatternMotionViewConfig, ShapeIdentifyPatternMotionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-identify-pattern-motion';
const choices = ['translation', 'rotation', 'reflection'] as const;

export function ShapeIdentifyPatternMotionCore({payload}: {
    config: ShapeIdentifyPatternMotionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    const problem = validateMotifTransformation(VIEW_ID, data);
    const first = (seed >>> 0) % choices.length;
    const ordered = [...choices.slice(first), ...choices.slice(0, first)];

    return (
        <MotifExercise>
            <h1 className="text-center text-xl font-bold">Which motion takes motif A to motif B?</h1>
            <OrnamentStrip data={problem} solution={isSolutionView} />
            <ul className="grid grid-cols-3 gap-3" aria-label="Possible motions">
                {ordered.map(motion => {
                    const selected = isSolutionView && motion === problem.motion.kind;
                    return (
                        <li key={motion} data-motion-choice={motion} data-selected={selected || undefined}
                            className={selected
                                ? 'rounded-xl border-2 border-emerald-500 bg-emerald-50 p-3 text-center font-bold text-emerald-950'
                                : 'rounded-xl border-2 border-slate-200 bg-white p-3 text-center font-semibold'}>
                            {motifMotionNames[motion]}
                        </li>
                    );
                })}
            </ul>
        </MotifExercise>
    );
}

export const ShapeIdentifyPatternMotion = withConfig(ShapeIdentifyPatternMotionViewSchema, ShapeIdentifyPatternMotionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeIdentifyPatternMotion payload={payload} />);
    };
}
