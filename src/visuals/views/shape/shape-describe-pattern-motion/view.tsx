import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {describeOrnamentMotion, MotifExercise, OrnamentStrip, validateMotifTransformation} from '../motif-transformation-view.tsx';
import {type ShapeDescribePatternMotionViewConfig, ShapeDescribePatternMotionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-describe-pattern-motion';

export function ShapeDescribePatternMotionCore({payload}: {
    config: ShapeDescribePatternMotionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const problem = validateMotifTransformation(VIEW_ID, data);

    return (
        <MotifExercise>
            <h1 className="text-center text-xl font-bold">Describe how motif A moves onto motif B</h1>
            <OrnamentStrip data={problem} solution={isSolutionView} />
            {isSolutionView ? (
                <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-lg font-semibold text-emerald-950"
                    data-role="motion-description">{describeOrnamentMotion(problem.motion)}</p>
            ) : (
                <p className="text-lg">Give the direction and distance for a slide, the center, direction and angle for a turn, or the mirror line for a flip.</p>
            )}
        </MotifExercise>
    );
}

export const ShapeDescribePatternMotion = withConfig(ShapeDescribePatternMotionViewSchema, ShapeDescribePatternMotionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeDescribePatternMotion payload={payload} />);
    };
}
