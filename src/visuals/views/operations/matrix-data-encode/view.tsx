import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMatrixIndexedProblem} from '../../../../types/problem-guards/matrix.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {KeyedMatrixDisplay} from '../matrix-rendering.tsx';
import {DirectedNetwork, matrixAxes, reading} from '../matrix-data-rendering.tsx';
import {MatrixDataEncodeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-data-encode';
export function MatrixDataEncodeCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'result']);
    if (!isMatrixIndexedProblem(data)) throw new ViewValidationError(id, 'The matrix values, keys or computed result are inconsistent.');
    const {source} = data, network = data.context === 'network';
    const record = (network && data.records.find(r => r.value === 1)) || data.records[0]!;
    return <ExerciseCard title={network ? 'Encode the directed network' : 'Encode the keyed records'}>
        <p>{matrixAxes(data)} Build the {network ? 'adjacency ' : ''}matrix using this order.</p>
        <p>Rows · {source.rows.join(', ')}<br/>Columns · {source.columns.join(', ')}</p>
        {network ? <DirectedNetwork data={data}/> : <ul className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg bg-slate-100 p-3 text-base">
            {data.records.map(r => <li key={`${r.row},${r.column}`}>{source.rows[r.row]} / {source.columns[r.column]} · {r.value}</li>)}</ul>}
        {payload.isSolutionView && <WorkedAnswer><KeyedMatrixDisplay matrix={source} label="Encoded matrix"/>
            <p>Entry ({record.row + 1}, {record.column + 1}) is {record.value}. {reading(data.context, source.rows[record.row]!, source.columns[record.column]!, record.value)}</p>
            {network && <p>Every absent arrow gives 0, including all diagonal entries.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const MatrixDataEncode = withConfig(MatrixDataEncodeViewSchema, MatrixDataEncodeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixDataEncode payload={payload}/>);
};
