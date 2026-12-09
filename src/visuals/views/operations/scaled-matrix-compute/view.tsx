import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMatrixScalarProblem} from '../../../../types/problem-guards/matrix.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {KeyedMatrixDisplay, MatrixDisplay, signedOperand} from '../matrix-rendering.tsx';
import {ScaledMatrixComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'scaled-matrix-compute';
export function ScaledMatrixComputeCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'result']);
    if (!isMatrixScalarProblem(data)) throw new ViewValidationError(id, 'The matrix values, keys or computed result are inconsistent.');
    const {payoffs, scalar, result} = data;
    return <ExerciseCard title="Rescale the payoff matrix">
        <p>The entries are your payoffs in points, indexed by your choice (row) and the other player’s choice (column).
            A revised scoring rule multiplies every payoff by {scalar}. Give the new matrix in the same order.</p>
        <KeyedMatrixDisplay matrix={payoffs} label="Original payoffs"/>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Multiply every entry by {scalar}, keeping all {payoffs.rows.length} rows and {payoffs.columns.length} columns.</p>
            <MatrixDisplay entries={payoffs.entries.map(row => row.map(x => `${scalar} · ${signedOperand(x)}`))} label="Entrywise scaling work"/>
            <KeyedMatrixDisplay matrix={{...payoffs, entries: result}} label="Revised payoffs"/>
            <p>Your choice {payoffs.rows[0]} against {payoffs.columns[0]} now pays {result[0]![0]} points.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const ScaledMatrixCompute = withConfig(ScaledMatrixComputeViewSchema, ScaledMatrixComputeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ScaledMatrixCompute payload={payload}/>);
};
