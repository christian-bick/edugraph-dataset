import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneMotionExercise} from '../plane-motion-exercises.tsx';
import {PlaneTransformationCoordinateEffectsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PlaneTransformationCoordinateEffectsViewSchema, ({payload}: {payload: ViewRenderPayload<'plane-transformation-coordinate-effects'>}) =>
    <PlaneMotionExercise data={payload.problem.data} mode="coordinates" answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'plane-transformation-coordinate-effects'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
