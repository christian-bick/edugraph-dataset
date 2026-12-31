import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {EverydayQuantityRuleView} from '../everyday-quantity-rule-view.tsx';
import {type EverydayDependenceExplanationViewConfig, EverydayDependenceExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'everyday-dependence-explanation';

interface CoreProps {
    config: EverydayDependenceExplanationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

const Core = ({payload}: CoreProps) => (
    <EverydayQuantityRuleView data={payload.problem.data} task="verbal-rule" seed={payload.seed}
        isSolutionView={payload.isSolutionView} viewId={VIEW_ID} />
);

export const EverydayDependenceExplanation = withConfig(EverydayDependenceExplanationViewSchema, Core);

let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<EverydayDependenceExplanation payload={payload} />);
};
