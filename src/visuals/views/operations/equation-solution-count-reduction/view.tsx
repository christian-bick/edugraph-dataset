import {createRoot} from 'react-dom/client';
import {isSingleVariableAffineProblem} from '../../../../types/problem-guards/single-variable-affine-equation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SingleVariableAffineExercise} from '../single-variable-affine-rendering.tsx';
import {EquationSolutionCountReductionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-solution-count-reduction';
export function EquationSolutionCountReductionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isSingleVariableAffineProblem(data) || data.profile !== 'classify') {
        throw new ViewValidationError(id, 'Expected the checked original affine equation and its reductions.');
    }
    return <SingleVariableAffineExercise data={data} solved={payload.isSolutionView} />;
}
const View = withConfig(EquationSolutionCountReductionViewSchema, EquationSolutionCountReductionCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
}
