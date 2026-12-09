import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SectorAreaDerivation} from '../arc-sector-tasks.tsx';
import {SectorAreaDerivationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const View = withConfig(SectorAreaDerivationViewSchema, ({payload}: {payload: ViewRenderPayload<'sector-area-derivation'>}) =>
    <SectorAreaDerivation data={payload.problem.data} answer={payload.isSolutionView}/>);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<'sector-area-derivation'>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
