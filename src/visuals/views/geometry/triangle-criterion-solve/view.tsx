import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {TriangleCriteriaTask} from '../triangle-criteria-tasks.tsx';
import {TriangleCriterionSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'triangle-criterion-solve';
const View = withConfig(TriangleCriterionSolveViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <TriangleCriteriaTask data={payload.problem.data} proof={false} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
