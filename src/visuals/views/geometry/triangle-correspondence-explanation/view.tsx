import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TriangleCorrespondenceExplanationTask} from './task.tsx';
import {TriangleCorrespondenceExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'triangle-correspondence-explanation';
const View = withConfig(
    TriangleCorrespondenceExplanationViewSchema,
    ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
        <TriangleCorrespondenceExplanationTask data={payload.problem.data} answer={payload.isSolutionView} />
    )
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
