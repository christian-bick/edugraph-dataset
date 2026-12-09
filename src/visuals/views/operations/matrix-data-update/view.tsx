import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMatrixIndexedProblem} from '../../../../types/problem-guards/matrix.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {KeyedMatrixDisplay} from '../matrix-rendering.tsx';
import {matrixAxes, reading} from '../matrix-data-rendering.tsx';
import {MatrixDataUpdateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-data-update';
export function MatrixDataUpdateCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'result']);
    if (!isMatrixIndexedProblem(data)) throw new ViewValidationError(id, 'The matrix values, keys or computed result are inconsistent.');
    const {source, change, result} = data;
    const request = change.kind === 'replace' ? `Replace the entry for row ${source.rows[change.row]} and column ${source.columns[change.column]} with ${change.value}. Keep every other entry and both key orders.`
        : `${change.kind === 'select' ? 'Select' : 'Reorder'} the rows as ${change.rows.map(i => source.rows[i]).join(', ')} and the columns as ${change.columns.map(j => source.columns[j]).join(', ')}.`;
    const i = change.kind === 'replace' ? change.row : 0, j = change.kind === 'replace' ? change.column : 0;
    return <ExerciseCard title="Update the keyed matrix">
        <p>{matrixAxes(data)}</p><KeyedMatrixDisplay matrix={source} label="Given matrix"/>
        <p>{request} Give the resulting keyed matrix and interpret its entry ({i + 1}, {j + 1}).</p>
        {payload.isSolutionView && <WorkedAnswer><KeyedMatrixDisplay matrix={result} label="Updated matrix"/>
            <p>Entry ({i + 1}, {j + 1}) is {result.entries[i]![j]}. {reading(data.context, result.rows[i]!, result.columns[j]!, result.entries[i]![j]!)}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const MatrixDataUpdate = withConfig(MatrixDataUpdateViewSchema, MatrixDataUpdateCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixDataUpdate payload={payload}/>);
};
