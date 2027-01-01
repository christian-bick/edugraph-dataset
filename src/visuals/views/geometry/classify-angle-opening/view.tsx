import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {counterclockwiseAngleArc, pointOnAngleCircle} from '../helpers.ts';
import {ClassifyAngleOpeningViewSchema, type ClassifyAngleOpeningViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'classify-angle-opening';
const groups = [
    {name: 'acute', limit: 90, relation: 'less than a right angle (90°)'},
    {name: 'right', limit: 91, relation: 'exactly 90°'},
    {name: 'obtuse', limit: 180, relation: 'greater than 90° and less than 180°'},
    {name: 'straight', limit: 181, relation: 'exactly 180°'},
    {name: 'reflex', limit: 360, relation: 'greater than a straight angle (180°) and less than 360°'}
] as const;

function OpeningDiagram({start, angle, benchmark = false}: {start: number; angle: number; benchmark?: boolean}) {
    const center = 100;
    const radius = 77;
    const end = start + angle;
    const a = pointOnAngleCircle(center, center, radius, start);
    const b = pointOnAngleCircle(center, center, radius, end);
    const arc = counterclockwiseAngleArc(center, center, benchmark ? 44 : 53, start, end);
    return <svg viewBox="0 0 200 200" role="img" aria-label={benchmark ? `${angle} degree benchmark` : 'Two rays with the opening shaded'}
        className={benchmark ? 'h-24 w-24' : 'h-48 w-48'}>
        <path d={`${arc} L ${center} ${center} Z`} fill="#dbeafe" />
        <path d={`M ${a.x} ${a.y} L ${center} ${center} L ${b.x} ${b.y}`}
            stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d={arc} stroke="#1d4ed8" strokeWidth="3" fill="none" data-role="opening-arc" />
        <circle cx={center} cy={center} r="3" fill="#0f172a" />
    </svg>;
}

export function ClassifyAngleOpeningCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: ClassifyAngleOpeningViewConfig;
}) {
    const {angleMeasure, openingStartDegrees = 0} = payload.problem.data;
    const group = groups.find(({limit}) => angleMeasure < limit);
    if (!isSafeInteger(angleMeasure) || angleMeasure <= 0 || !group
        || !isSafeInteger(openingStartDegrees) || openingStartDegrees < 0 || openingStartDegrees >= 360) {
        throw new ViewValidationError(VIEW_ID, 'Expected one marked opening between zero and one full turn.');
    }

    return <ExerciseCard title="Classify the marked angle">
        <p>Is the blue opening acute, right, obtuse, straight or reflex? Compare it with the right and straight angle benchmarks.</p>
        <div className="flex flex-wrap items-center justify-center gap-6 rounded-lg border border-slate-200">
            <OpeningDiagram start={openingStartDegrees} angle={angleMeasure} />
            <div className="flex gap-2 text-center text-base">
                <figure><OpeningDiagram start={0} angle={90} benchmark /><figcaption>Right · 90°</figcaption></figure>
                <figure><OpeningDiagram start={0} angle={180} benchmark /><figcaption>Straight · 180°</figcaption></figure>
            </div>
        </div>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The blue opening measures {angleMeasure}°. It is {group.relation}, so the angle is <strong>{group.name}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ClassifyAngleOpening = withConfig(ClassifyAngleOpeningViewSchema, ClassifyAngleOpeningCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ClassifyAngleOpening payload={payload} />);
    };
}
