import {createRoot} from 'react-dom/client';
import {isCircleTheorem} from '../../../../types/circle-theorem-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CircleTheoremDiagram} from '../circle-theorem-diagram.tsx';
import {SemicircleAngleCalculationViewSchema, type SemicircleAngleCalculationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'semicircle-angle-calculation';

export function SemicircleAngleCalculationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: SemicircleAngleCalculationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isCircleTheorem(data) || !data.angleStudy) throw new ViewValidationError(VIEW_ID, 'Expected a diameter triangle with one given acute angle.');
    const {givenVertex, givenDegrees, missingDegrees} = data.angleStudy;
    const given = givenVertex === 'A' ? '∠CAB' : '∠ABC';
    const missing = givenVertex === 'A' ? '∠ABC' : '∠CAB';
    return <ExerciseCard title="Find the missing angle in the circle">
        <p>O is the center. The points A, B and C lie on the circle, and {given} is {givenDegrees}°.</p>
        <CircleTheoremDiagram data={data} answer={payload.isSolutionView} />
        <p>Identify the diameter, use it to find ∠ACB, and calculate {missing} in degrees.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>AB passes through the center O, so AB is a diameter. By Thales’ theorem, the angle ∠ACB subtended
                by the diameter is 90°.</p>
            <p>The triangle’s angles sum to 180°. Therefore {missing} = 180° − 90° − {givenDegrees}° = <strong>{missingDegrees}°</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const SemicircleAngleCalculation = withConfig(SemicircleAngleCalculationViewSchema, SemicircleAngleCalculationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SemicircleAngleCalculation payload={payload} />);
    };
}
