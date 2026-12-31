import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {CategoryFrequencyTable} from '../category-frequency-table.tsx';
import {CategoryTableConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'category-table-construction';
const CategoryTableConstruction = withConfig(CategoryTableConstructionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) =>
    <CategoryFrequencyTable payload={payload} mode="construct" />
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<CategoryTableConstruction payload={payload} />);
    };
}
