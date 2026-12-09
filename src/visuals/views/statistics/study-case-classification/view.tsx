import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {StudyDesignExercise} from '../study-design-presentation.tsx';
import {StudyCaseClassificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'study-case-classification';
const View = withConfig(StudyCaseClassificationViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <StudyDesignExercise data={payload.problem.data} action="classify" answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
