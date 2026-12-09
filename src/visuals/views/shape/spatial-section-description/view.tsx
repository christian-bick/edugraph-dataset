import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SpatialSectionTask} from './task.tsx';
import {SpatialSectionDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'spatial-section-description';
const View = withConfig(SpatialSectionDescriptionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <SpatialSectionTask data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
