import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ShapePatternRuleView} from '../shape-pattern-rule-view.tsx';
import {type ShapePatternRuleChoiceViewConfig, ShapePatternRuleChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-pattern-rule-choice';

export function ShapePatternRuleChoiceCore({payload}: {
    config: ShapePatternRuleChoiceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    return <ShapePatternRuleView mode="choice" viewId={VIEW_ID} payload={payload} />;
}

export const ShapePatternRuleChoice = withConfig(ShapePatternRuleChoiceViewSchema, ShapePatternRuleChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ShapePatternRuleChoice payload={payload} />);
        }
    };
}
