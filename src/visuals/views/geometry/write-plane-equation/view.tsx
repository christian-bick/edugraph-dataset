import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {spatialDot} from '../../../../types/spatial-affine-objects.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {normalExpression} from '../spatial-affine-format.tsx';
import {spatialCoordinates} from '../spatial-vector-format.tsx';
import {WritePlaneEquationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'write-plane-equation';
type Payload = ViewRenderPayload<typeof id>;

export function WritePlaneEquationCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile === 'line') throw new ViewValidationError(id, 'Expected points defining a plane or a point and a normal.');
    const parametric = data.profile === 'plane-parametric';
    const [u, v] = data.directions;
    const [b, c] = data.points;
    return <ExerciseCard title={parametric ? 'Write a plane parametrization' : 'Write a point-normal plane equation'}>
        <p className="font-mono">A {spatialCoordinates(data.base)} {parametric
            ? <>B {spatialCoordinates(b)} C {spatialCoordinates(c)}</> : <>Normal n = {spatialCoordinates(data.normal)}</>}</p>
        <p>{parametric ? 'Use the three points to choose a base point and two independent direction vectors. Write the plane with two real parameters and check that all three points belong to it.'
            : 'Use the point and normal to write a point-normal equation. Expand it and check the given point.'}</p>
        {payload.isSolutionView && <WorkedAnswer>
            {parametric ? <>
                <p className="font-mono">u = B − A = {spatialCoordinates(u)} v = C − A = {spatialCoordinates(v)}</p>
                <p>u has a nonzero first component and v has zero first component. Since v is nonzero, they are independent.</p>
                <p className="font-mono">X = {spatialCoordinates(data.base)} + s{spatialCoordinates(u)} + t{spatialCoordinates(v)}, s, t ∈ ℝ</p>
                <p>The parameter pairs (0, 0), (1, 0) and (0, 1) give A, B and C respectively.</p>
            </> : <>
                <p className="font-mono">n · (X − A) = 0 ⇔ {normalExpression(data.normal)} = {data.constant}</p>
                <p>The right side is n · A = {spatialDot(data.normal, data.base)}, so the given point satisfies the plane equation. Its nonzero normal is the given n.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(WritePlaneEquationViewSchema, WritePlaneEquationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
