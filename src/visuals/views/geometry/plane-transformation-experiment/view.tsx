import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneMotionExercise} from '../plane-motion-exercises.tsx';
import {PlaneTransformationExperimentViewSchema, type PlaneTransformationExperimentViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PlaneTransformationExperimentViewSchema, ({payload, config}: {
    payload: ViewRenderPayload<'plane-transformation-experiment'>;
    config: PlaneTransformationExperimentViewConfig;
}) =>
    <PlaneMotionExercise data={payload.problem.data} mode="experiment" answer={payload.isSolutionView} degreeReference={config.degreeReference}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'plane-transformation-experiment'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
