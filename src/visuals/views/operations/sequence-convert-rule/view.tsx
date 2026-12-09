import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {SequenceRuleConversionTask} from '../indexed-sequence-tasks.tsx';
import {SequenceConvertRuleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'sequence-convert-rule'>;
const View = withConfig(SequenceConvertRuleViewSchema, ({payload}: {payload: Payload}) => {
    const data = payload.problem.data;
    const explicitResult = data.affineIndexLaw !== null || (data.family === 'geometric' && Boolean(payload.seed & 1));
    return <SequenceRuleConversionTask data={data} answer={payload.isSolutionView} explicitResult={explicitResult} />;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
