import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PythagoreanLengthExercise} from '../pythagorean-length-exercise.tsx';
import {PythagoreanHypotenuseStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(PythagoreanHypotenuseStoryViewSchema, ({payload}: {payload: ViewRenderPayload<'pythagorean-hypotenuse-story'>}) =>
    <PythagoreanLengthExercise data={payload.problem.data} task="hypotenuse" story answer={payload.isSolutionView}/>
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'pythagorean-hypotenuse-story'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
