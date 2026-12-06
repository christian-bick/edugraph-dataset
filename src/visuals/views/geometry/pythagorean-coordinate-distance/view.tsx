import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PythagoreanLengthExercise} from '../pythagorean-length-exercise.tsx';
import {PythagoreanCoordinateDistanceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PythagoreanCoordinateDistanceViewSchema, ({payload}: {payload: ViewRenderPayload<'pythagorean-coordinate-distance'>}) =>
    <PythagoreanLengthExercise data={payload.problem.data} task="coordinate" answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'pythagorean-coordinate-distance'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
