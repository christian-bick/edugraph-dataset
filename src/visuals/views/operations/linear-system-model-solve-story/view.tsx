import {createRoot} from 'react-dom/client';
import {isPlanarLinearSystemProblem} from '../../../../types/problem-guards/planar-linear-system.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlanarSystemExercise} from '../planar-linear-system-rendering.tsx';
import {LinearSystemModelSolveStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'linear-system-model-solve-story';
const receiptItems = [
    [{singular: 'notebook', plural: 'notebooks'}, {singular: 'folder', plural: 'folders'}],
    [{singular: 'muffin', plural: 'muffins'}, {singular: 'cookie', plural: 'cookies'}],
    [{singular: 'box of pears', plural: 'boxes of pears'}, {singular: 'box of peaches', plural: 'boxes of peaches'}]
] as const;

export function LinearSystemModelSolveStoryCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isPlanarLinearSystemProblem(data) || (data.profile !== 'model')) {
        throw new ViewValidationError(id, 'The system does not supply the required evidence.');
    }
    return <PlanarSystemExercise data={data} solved={payload.isSolutionView} items={receiptItems[payload.seed % receiptItems.length]!} />;
}
const View = withConfig(LinearSystemModelSolveStoryViewSchema, LinearSystemModelSolveStoryCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
