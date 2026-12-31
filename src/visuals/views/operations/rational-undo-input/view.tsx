import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalUndoView} from '../rational-undo-view.tsx';
import {RationalUndoInputViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-undo-input';
const RationalUndoInput = withConfig(RationalUndoInputViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <RationalUndoView payload={payload} mode="recover" />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<RationalUndoInput payload={payload} />);
    };
}
