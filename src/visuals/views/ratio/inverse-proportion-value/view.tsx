import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {InverseProportionRoute} from '../inverse-proportion-route.tsx';
import {InverseProportionValueViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'inverse-proportion-value';
const InverseProportionValue = withConfig(InverseProportionValueViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <InverseProportionRoute payload={payload} model={false} />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<InverseProportionValue payload={payload} />);
    };
}
