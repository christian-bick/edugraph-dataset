import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {EverydayQuantityRuleView} from '../everyday-quantity-rule-view.tsx';
import {type EverydayQuantityProblemViewConfig, EverydayQuantityProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'everyday-quantity-problem';

interface CoreProps {
    config: EverydayQuantityProblemViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

const Core = ({payload}: CoreProps) => (
    <EverydayQuantityRuleView data={payload.problem.data} task="scale" seed={payload.seed}
        isSolutionView={payload.isSolutionView} viewId={VIEW_ID} />
);

export const EverydayQuantityProblem = withConfig(EverydayQuantityProblemViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<EverydayQuantityProblem payload={payload} />);
};
