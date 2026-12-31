import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCylinderSurfaceProblem} from '../../../../types/problem-guards/curved-solid-surface.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {GeometryExercise} from '../../geometry/geometry-exercise-layout.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CylinderSurfaceDiagram} from './diagram.tsx';
import {CylinderSurfaceUnrollingViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'cylinder-surface-unrolling';

export function CylinderSurfaceUnrollingCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'solid', 'unit', 'radius', 'height', 'circumferencePiCoefficient',
        'diskAreaPiCoefficient', 'lateralAreaPiCoefficient', 'surfaceAreaPiCoefficient']);
    if (!isCylinderSurfaceProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a cylinder with exact circumference, disk areas and total surface area.');
    }
    const {radius, height, circumferencePiCoefficient: circumference, diskAreaPiCoefficient: disk,
        lateralAreaPiCoefficient: lateral, surfaceAreaPiCoefficient: total} = data;
    const solution = isSolutionView && <>
        <p data-evidence="circumference">The rectangle wraps once around a base, so its width is the circumference.</p>
        <p className="font-medium">C = 2πr = 2π × {radius} cm = {circumference}π cm</p>
        <p data-evidence="lateral-area">Rectangle area = C × h = {circumference}π cm × {height} cm = {lateral}π cm²</p>
        <p data-evidence="disk-area">One disk area = πr² = π({radius} cm)² = {disk}π cm²</p>
        <p data-result="total-area" className="font-semibold">
            Total surface area = {lateral}π cm² + 2 × {disk}π cm² = <strong>{total}π cm²</strong>
        </p>
    </>;
    return <GeometryExercise
        prompt="Find the width of the unrolled rectangle. Calculate the areas of the rectangle and both disks, then give the cylinder’s total surface area exactly in terms of π."
        solution={solution}>
        <CylinderSurfaceDiagram data={data} showWidth={isSolutionView} />
    </GeometryExercise>;
}

export const CylinderSurfaceUnrolling = withConfig(CylinderSurfaceUnrollingViewSchema, CylinderSurfaceUnrollingCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<CylinderSurfaceUnrolling payload={payload} />);
    };
}
