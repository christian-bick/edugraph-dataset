import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlaneMotionExercise} from '../plane-motion-exercises.tsx';
import {PlaneTransformationCriterionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PlaneTransformationCriterionViewSchema, ({payload}: {payload: ViewRenderPayload<'plane-transformation-criterion'>}) =>
    <PlaneMotionExercise data={payload.problem.data} mode="criterion" answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'plane-transformation-criterion'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
