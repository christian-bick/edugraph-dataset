import {createRoot} from 'react-dom/client';
import {isTriangleSideAngleAttributesProblem, triangleClasses, type GeometryClassificationPoint as Point} from '../../../../types/geometry-classification.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {EdgeMarks, edgeUnit, PolygonOutline, projectPolygon} from '../marked-polygon-display.tsx';
import {TriangleDualClassificationViewSchema, type TriangleDualClassificationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'triangle-dual-classification';
const sideEvidence = {
    equilateral: 'All three sides have matching tick marks.',
    isosceles: 'Exactly two sides have matching tick marks.',
    scalene: 'The three sides have different tick patterns.'
};
const angleEvidence = {
    acute: 'The largest opening is smaller than the 90° guide, so all three angles are acute.',
    right: 'The largest opening matches the 90° guide.',
    obtuse: 'The largest opening extends beyond the 90° guide.'
};

function LargestAngleGuide({points, index}: {points: readonly Point[]; index: number}) {
    const p = points[index]!;
    const a = edgeUnit(p, points[(index + 1) % 3]!);
    const b = edgeUnit(p, points[(index + 2) % 3]!);
    const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1;
    const perpendicular = [-a[1] * sweep, a[0] * sweep] as const;
    const at = (direction: Point, distance: number) => [p[0] + direction[0] * distance, p[1] + direction[1] * distance] as const;
    const guide = at(perpendicular, 36);
    const radius = 20;
    const corner = at([a[0] + perpendicular[0], a[1] + perpendicular[1]], 12);
    return <g data-role="largest-angle-guide">
        <path d={`M ${at(a, radius).join(' ')} A ${radius} ${radius} 0 0 ${sweep > 0 ? 1 : 0} ${at(b, radius).join(' ')}`}
            stroke="#1d4ed8" strokeWidth="3" fill="none" />
        <path d={`M ${p.join(' ')} L ${guide.join(' ')} M ${at(a, 12).join(' ')} L ${corner.join(' ')} L ${at(perpendicular, 12).join(' ')}`}
            stroke="#b45309" strokeWidth="2" strokeDasharray="3 3" fill="none" />
    </g>;
}

export function TriangleDualClassificationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: TriangleDualClassificationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isTriangleSideAngleAttributesProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a nondegenerate marked triangle.');
    const {squaredSides: [ab, bc, ca], rotationDegrees} = data;
    const base = Math.sqrt(ab);
    const x = (ab + ca - bc) / (2 * base);
    const points = projectPolygon([[0, 0], [base, 0], [x, Math.sqrt(ca - x * x)]], rotationDegrees);
    const {sideClass, angleClass, largestAngleVertex} = triangleClasses(data);
    const lengths = [...new Set(data.squaredSides)].sort((a, b) => a - b);
    return <ExerciseCard title="Classify one triangle in two ways">
        <p>Give the most specific side class and the angle class for this triangle. Explain both classifications using the markings.</p>
        <PolygonOutline points={points} description="One triangle with side ticks and its largest opening compared with a right angle">
            {points.map((from, index) => <EdgeMarks key={index} from={from} to={points[(index + 1) % 3]!}
                count={lengths.indexOf(data.squaredSides[index]!) + 1} kind="equal" />)}
            <LargestAngleGuide points={points} index={largestAngleVertex} />
        </PolygonOutline>
        <p className="text-sm text-slate-700">Matching tick patterns mark equal side lengths. Different patterns mark different lengths.
            The blue arc marks a largest angle.
            The dashed orange guide makes a right angle with one of its sides.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p><strong>{sideClass} by sides.</strong> {sideEvidence[sideClass]}</p>
            <p><strong>{angleClass} by angles.</strong> {angleEvidence[angleClass]}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const TriangleDualClassification = withConfig(TriangleDualClassificationViewSchema, TriangleDualClassificationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<TriangleDualClassification payload={payload} />);
    };
}
