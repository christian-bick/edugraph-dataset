import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {InverseProportionRoute} from '../inverse-proportion-route.tsx';
import {InverseProportionModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'inverse-proportion-model';
const InverseProportionModel = withConfig(InverseProportionModelViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <InverseProportionRoute payload={payload} model={true} />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<InverseProportionModel payload={payload} />);
    };
}
