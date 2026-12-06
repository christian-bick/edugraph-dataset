import {createRoot} from 'react-dom/client';
import {isPlanarLinearSystemProblem} from '../../../../types/problem-guards/planar-linear-system.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {PlanarSystemExercise} from '../planar-linear-system-rendering.tsx';
import {LinearSystemAlgebraicSolveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'linear-system-algebraic-solve';
export function LinearSystemAlgebraicSolveCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isPlanarLinearSystemProblem(data) || (data.profile !== 'substitution' && data.profile !== 'elimination')) {
        throw new ViewValidationError(id, 'The system does not supply the required evidence.');
    }
    return <PlanarSystemExercise data={data} solved={payload.isSolutionView} />;
}
const View = withConfig(LinearSystemAlgebraicSolveViewSchema, LinearSystemAlgebraicSolveCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
