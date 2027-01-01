import {createRoot} from 'react-dom/client';
import {isQuadrilateralSideRelationsProblem, quadrilateralSideRelations} from '../../../../types/geometry-classification.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {EdgeMarks, PolygonOutline, projectPolygon} from '../marked-polygon-display.tsx';
import {QuadrilateralSideClassificationViewSchema, type QuadrilateralSideClassificationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'quadrilateral-side-classification';
const sides = ['AB', 'BC', 'CD', 'DA'];
const oppositePairs = ['AB and CD', 'BC and DA'];

export function QuadrilateralSideClassificationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: QuadrilateralSideClassificationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isQuadrilateralSideRelationsProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a marked convex quadrilateral.');
    const {parallel, kitePairing} = quadrilateralSideRelations(data);
    const points = projectPolygon(data.vertices);
    const pairs = oppositePairs.filter((_, index) => parallel[index]);
    return <ExerciseCard title="Classify a quadrilateral by its sides">
        <p>Decide whether this quadrilateral is a parallelogram, trapezoid or kite. Give every name that fits and justify each
            choice using the marked sides. A trapezoid has at least one pair of parallel opposite sides.</p>
        <PolygonOutline points={points} description="Quadrilateral with matching arrows for parallel sides or matching ticks for equal sides">
            {points.map((from, index) => {
                const to = points[(index + 1) % 4]!;
                const pair = index % 2;
                return <g key={index}>
                    {parallel[pair] && <EdgeMarks from={from} to={to} count={pair + 1} kind="parallel" />}
                    {kitePairing && <EdgeMarks from={from} to={to} count={kitePairing[index]! + 1} kind="equal" />}
                </g>;
            })}
        </PolygonOutline>
        <p className="text-sm text-slate-700">Matching arrows mark each parallel pair. Matching ticks show each pair of equal adjacent sides.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {pairs.length === 2 && <p><strong>Parallelogram and trapezoid.</strong> Both opposite pairs
                are parallel ({pairs.join(', ')}). Two pairs satisfy the parallelogram rule and also the “at least one pair” rule for a trapezoid.</p>}
            {pairs.length === 1 && <p><strong>Trapezoid.</strong> {pairs[0]} form the only parallel pair of opposite sides.</p>}
            {kitePairing && <p><strong>Kite.</strong> The marked pairs consist of equal adjacent sides.{' '}
                {sides.filter((_, index) => kitePairing[index] === 0).join(' and ')} form one pair, and{' '}
                {sides.filter((_, index) => kitePairing[index] === 1).join(' and ')} form the other.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const QuadrilateralSideClassification = withConfig(QuadrilateralSideClassificationViewSchema, QuadrilateralSideClassificationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<QuadrilateralSideClassification payload={payload} />);
    };
}
