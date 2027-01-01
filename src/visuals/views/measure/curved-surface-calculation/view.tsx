import {createRoot} from 'react-dom/client';
import type {ConeSurfaceProblem, SphereSurfaceProblem} from '../../../../types/curved-solid-surface-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isConeOrSphereSurface} from '../../../../types/problem-guards/curved-solid-surface.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {GeometryExercise} from '../../geometry/geometry-exercise-layout.tsx';
import {CurvedSurfaceCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'curved-surface-calculation';

function SolidDimensions({data}: {data: ConeSurfaceProblem | SphereSurfaceProblem}) {
    if (data.solid === 'sphere') return (
        <svg viewBox="0 0 310 210" className="block h-auto w-full max-w-[410px]" role="img" aria-label="Sphere and its great-circle radius">
            <circle cx="150" cy="104" r="82" fill="#e0f2fe" stroke="#1e40af" strokeWidth="2" />
            <ellipse cx="150" cy="104" rx="82" ry="25" fill="none" stroke="#64748b" strokeDasharray="5 4" />
            <path d="M150 104H232" stroke="#1e40af" strokeWidth="2.4" />
            <circle cx="150" cy="104" r="3" fill="#1e40af" />
            <text x="191" y="95" textAnchor="middle" fill="#172554" fontSize="14" fontWeight="bold"
                paintOrder="stroke" stroke="#e0f2fe" strokeWidth="3">{data.radius} cm</text>
        </svg>
    );
    const scale = Math.min(87 / data.radius, 127 / data.height);
    const radius = data.radius * scale, top = 159 - data.height * scale, right = 140 + radius;
    return (
        <svg viewBox="0 0 310 210" className="block h-auto w-full max-w-[410px]" role="img" aria-label="Cone with the radius and slant height marked">
            <path d={`M140 ${top}L${140 - radius} 159A${radius} ${radius * .23} 0 0 0 ${right} 159Z`}
                fill="#e0f2fe" stroke="#1e40af" strokeWidth="2" />
            <path d={`M${140 - radius} 159A${radius} ${radius * .23} 0 0 1 ${right} 159`}
                fill="none" stroke="#64748b" strokeDasharray="5 4" />
            <path d={`M140 159H${right}L140 ${top}`} stroke="#1e40af" fill="none" strokeWidth="2.6" />
            <circle cx="140" cy="159" r="3" fill="#1e40af" />
            <text x={140 + radius / 2} y="151" textAnchor="middle" fill="#172554" fontSize="13" fontWeight="bold"
                paintOrder="stroke" stroke="#e0f2fe" strokeWidth="3">{data.radius} cm</text>
            <text x={146 + radius / 2} y={(159 + top) / 2 - 5} fill="#172554" fontSize="13" fontWeight="bold">{data.slantHeight} cm</text>
        </svg>
    );
}

export function CurvedSurfaceCalculationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isConeOrSphereSurface(data)) throw new ViewValidationError(VIEW_ID, 'Expected one cone or sphere with exact surface-area evidence.');
    const {radius, surfaceAreaPiCoefficient} = data;
    const total = <p className="font-semibold" data-result="total-area">Total surface area = {surfaceAreaPiCoefficient}π cm².</p>;
    const solution = data.solid === 'cone' ? <>
        <p>Base disk area = πr² = π × {radius}² = {data.diskAreaPiCoefficient}π cm².</p>
        <p>Lateral area = πrs = π × {radius} × {data.slantHeight} = {data.lateralAreaPiCoefficient}π cm².</p>
        <p>Add the base and lateral areas, {data.diskAreaPiCoefficient}π + {data.lateralAreaPiCoefficient}π.</p>
        {total}
    </> : <>
        <p>The great disk has the same radius as the sphere. Its area is πr² = π × {radius}² = {data.greatDiskAreaPiCoefficient}π cm².</p>
        <p>The sphere’s surface area is four times that area.</p>
        {total}
    </>;
    return <GeometryExercise prompt={`Calculate the total surface area of the ${data.solid} exactly in terms of π. Show the area calculation.`}
        solution={isSolutionView && solution}>
        <SolidDimensions data={data} />
    </GeometryExercise>;
}

const View = withConfig(CurvedSurfaceCalculationViewSchema, CurvedSurfaceCalculationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
