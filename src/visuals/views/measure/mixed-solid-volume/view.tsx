import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MixedSolidAssemblyView} from '../mixed-solid-assembly-view.tsx';
import {MixedSolidVolumeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'mixed-solid-volume';
const MixedSolidVolume = withConfig(MixedSolidVolumeViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <MixedSolidAssemblyView payload={payload} surface={false} />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MixedSolidVolume payload={payload} />);
    };
}
