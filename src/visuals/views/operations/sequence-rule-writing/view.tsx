import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SequenceRuleWritingTask} from '../indexed-sequence-tasks.tsx';
import {SequenceRuleWritingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'sequence-rule-writing'>;
const View = withConfig(SequenceRuleWritingViewSchema, ({payload}: {payload: Payload}) =>
    <SequenceRuleWritingTask data={payload.problem.data} answer={payload.isSolutionView}
        recursive={payload.problem.data.recurrence !== null} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
