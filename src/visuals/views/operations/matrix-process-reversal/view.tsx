import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isStagedMatrixProcessProblem} from '../../../../types/problem-guards/staged-matrix-process.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MatrixProcessReversalTask} from '../staged-matrix-process-tasks.tsx';
import {MatrixProcessReversalViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-process-reversal';
export function MatrixProcessReversalCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isStagedMatrixProcessProblem(data) || data.kind !== id) throw new ViewValidationError(id, 'Expected valid matrix process reversal data.');
    return <MatrixProcessReversalTask data={data} solved={payload.isSolutionView} />;
}
export const MatrixProcessReversal = withConfig(MatrixProcessReversalViewSchema, MatrixProcessReversalCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixProcessReversal payload={payload} />);
};
