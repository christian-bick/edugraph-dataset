import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CoordinateImageGrid, imageTrial, vertexName} from '../coordinate-image-task.tsx';
import {formatPoint} from '../plane-motion-rendering.tsx';
import {DilationImageDrawingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'dilation-image-drawing';

export function DilationImageDrawingCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {motion, source, image} = imageTrial(VIEW_ID, payload.problem.data);
    if (motion.kind !== 'dilation') throw new ViewValidationError(VIEW_ID, 'Expected one dilation about the origin.');
    const {scale} = motion;
    return <ExerciseCard title="Draw the dilation image">
        <p>Use O = (0, 0) as the center and {scale} as the scale factor. Plot A′, B′ and C′ and join them.
            Each image vertex belongs on the ray from O through its original vertex.</p>
        <CoordinateImageGrid source={source} motion={motion} image={payload.isSolutionView ? image : undefined} bound={16} rays />
        {payload.isSolutionView && <WorkedAnswer>
            <p>Multiply both coordinates of each vertex by {scale}. A vertex at O keeps both coordinates equal to zero.</p>
            <p data-role="dilation-correspondences">{source.map((point, index) =>
                `${vertexName(index)} ${formatPoint(point)} → ${vertexName(index)}′ ${formatPoint(image[index]!)}`).join(' · ')}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const DilationImageDrawing = withConfig(DilationImageDrawingViewSchema, DilationImageDrawingCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DilationImageDrawing payload={payload} />);
};
