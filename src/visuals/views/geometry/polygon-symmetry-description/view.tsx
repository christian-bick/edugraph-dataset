import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PolygonSymmetryDescriptionTask} from './task.tsx';
import {PolygonSymmetryDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'polygon-symmetry-description';
const View = withConfig(PolygonSymmetryDescriptionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <PolygonSymmetryDescriptionTask data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
