import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {FundamentalTheoremStatementTask} from '../complex-polynomial-identities.tsx';
import {FundamentalTheoremStatementViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'fundamental-theorem-statement';
const View = withConfig(FundamentalTheoremStatementViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) =>
    <FundamentalTheoremStatementTask data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
