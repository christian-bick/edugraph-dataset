import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TreatmentTask} from '../treatment-outcome-tasks.tsx';
import {TreatmentRandomizationTestViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'treatment-randomization-test';
const View = withConfig(TreatmentRandomizationTestViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <TreatmentTask data={payload.problem.data} task="test" answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
