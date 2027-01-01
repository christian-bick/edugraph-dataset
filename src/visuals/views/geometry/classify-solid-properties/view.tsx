import {createRoot} from 'react-dom/client';
import {isSolidFamilyAttributesProblem} from '../../../../types/geometry-classification.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SolidClassificationDiagram} from '../solid-classification-diagrams.tsx';
import {ClassifySolidPropertiesViewSchema, type ClassifySolidPropertiesViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'classify-solid-properties';
const evidence = {
    prism: 'Two congruent parallel polygon bases join through flat side faces. The side edges stay parallel.',
    pyramid: 'One polygon base joins triangular side faces whose side edges meet at a single apex.',
    cylinder: 'Two parallel circular bases join through one curved surface.',
    cone: 'One circular base joins a curved surface that narrows to a single apex.',
    sphere: 'One continuous curved surface has no base, edge or apex.'
};

export function ClassifySolidPropertiesCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: ClassifySolidPropertiesViewConfig;
}) {
    const {data} = payload.problem;
    if (!isSolidFamilyAttributesProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected varied examples from two solid families.');
    return <ExerciseCard title="Sort these solids by their properties">
        <p>Classify each solid as a prism, pyramid, cylinder, cone or sphere.
            Use the bases, the flat or curved surfaces and any edges that meet at a point.</p>
        <div className="grid grid-cols-3 gap-3">
            {data.solids.map((shape, index) => {
                const label = 'ABC'[index]!;
                return <figure key={label} className="rounded-lg border border-slate-200 bg-slate-50 text-center">
                    <SolidClassificationDiagram shape={shape} label={label} seed={payload.seed} index={index} />
                    <figcaption className="pb-2 font-semibold">{label}</figcaption>
                </figure>;
            })}
        </div>
        <p className="text-sm text-slate-700">Dashed lines mark hidden portions of edges.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <ul className="space-y-2">
                {data.solids.map(({family}, index) => <li key={index}>
                    <strong>{'ABC'[index]} is a {family}.</strong> {evidence[family]}
                </li>)}
            </ul>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ClassifySolidProperties = withConfig(ClassifySolidPropertiesViewSchema, ClassifySolidPropertiesCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ClassifySolidProperties payload={payload} />);
    };
}
