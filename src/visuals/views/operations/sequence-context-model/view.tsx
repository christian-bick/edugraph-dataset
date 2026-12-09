import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SequenceContextTask} from '../indexed-sequence-tasks.tsx';
import {SequenceContextModelViewSchema, type SequenceContextModelViewConfig} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'sequence-context-model'>;
const View = withConfig(SequenceContextModelViewSchema, ({payload, config}: {payload: Payload; config: SequenceContextModelViewConfig}) =>
    <SequenceContextTask data={payload.problem.data} answer={payload.isSolutionView} recursive={config.recursive ?? false} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
