import {createRoot} from 'react-dom/client';
import {isAlgebraicEquationProblem} from '../../../../types/problem-guards/algebra-statement.ts';
import {isTwoStepEquationProblem} from '../../../../types/problem-guards/algebra-two-step-equation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AlgebraEquationModelSolveBody} from '../algebra-statement-view.tsx';
import {TwoStepEquationModelBody} from '../two-step-equation-model.tsx';
import {AlgebraEquationModelSolveViewSchema, type AlgebraEquationModelSolveViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-equation-model-solve';
export const AlgebraEquationModelSolveCore = ({payload}: {config: AlgebraEquationModelSolveViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const data = payload.problem.data;
    // ambientChecks may validly be empty; the complete guard validates that required array.
    validateProblemData(VIEW_ID, data, ['kind', 'variable', 'ambientDomain', 'statement', 'candidateUniverse', 'assignment', 'candidateChecks', 'restrictedSolutions', 'ambientSolution', 'solutionCardinality', 'context', 'form', 'solutionWitness']);
    if (data.twoStep !== undefined) {
        if (!isTwoStepEquationProblem(data) || !data.twoStep.story) throw new ViewValidationError(VIEW_ID, 'The two-step evidence must describe the original equation and its quantitative situation.');
        return <TwoStepEquationModelBody data={data} isSolutionView={payload.isSolutionView} />;
    }
    if (!(isAlgebraicEquationProblem(data))) throw new ViewValidationError(VIEW_ID, 'The statement, domain, assignments or complete solution witnesses are inconsistent.');
    return <AlgebraEquationModelSolveBody data={data} isSolutionView={payload.isSolutionView} />;
};
export const AlgebraEquationModelSolve = withConfig(AlgebraEquationModelSolveViewSchema, AlgebraEquationModelSolveCore);
let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<AlgebraEquationModelSolve payload={payload} />);
};
