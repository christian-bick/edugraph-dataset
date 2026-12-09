import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TreatmentTask} from '../treatment-outcome-tasks.tsx';
import {TreatmentOutcomeComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'treatment-outcome-comparison';
const View = withConfig(TreatmentOutcomeComparisonViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <TreatmentTask data={payload.problem.data} task="compare" answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
