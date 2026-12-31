import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneGridDiagram, validatePlaneGridMotion} from '../plane-grid-motion-view.tsx';
import {type ShapeDrawMirrorImageViewConfig, ShapeDrawMirrorImageViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-draw-mirror-image';

export function ShapeDrawMirrorImageCore({payload}: {
    config: ShapeDrawMirrorImageViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validatePlaneGridMotion(VIEW_ID, data);
    const source = {role: 'source', polygon: data.source} as const;
    const answer = {role: 'answer', polygon: data.images.reflection} as const;

    return (
        <main className="w-[540px] max-w-full space-y-3 rounded-2xl bg-white p-5 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">Draw the mirror image across the dashed line.</h1>
            <div className="mx-auto w-[390px] max-w-full rounded-xl border border-slate-300 p-2">
                <PlaneGridDiagram data={data} label="Figure and mirror line" outlines={isSolutionView ? [source, answer] : [source]}
                    cue="reflection" distances={isSolutionView} />
            </div>
            {isSolutionView && (
                <p className="mx-auto max-w-[390px] rounded-lg bg-emerald-50 p-3 font-semibold" data-role="mirror-explanation">
                    Each reflected corner is the same distance from the mirror line as its matching original corner.
                </p>
            )}
        </main>
    );
}

export const ShapeDrawMirrorImage = withConfig(ShapeDrawMirrorImageViewSchema, ShapeDrawMirrorImageCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeDrawMirrorImage payload={payload} />);
    };
}
