import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMatrixEntrywiseProblem} from '../../../../types/problem-guards/matrix.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {MatrixDisplay, signedOperand} from '../matrix-rendering.tsx';
import {MatrixEntrywiseComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-entrywise-compute';
export function MatrixEntrywiseComputeCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'result']);
    if (!isMatrixEntrywiseProblem(data)) throw new ViewValidationError(id, 'The matrix values, keys or computed result are inconsistent.');
    const vector = data.profile === 'column-vector', add = data.operation === 'add', sign = add ? '+' : '−';
    const [a, b] = vector ? ['v', 'w'] : ['A', 'B'];
    const rows = data.left.length, cols = data.left[0]!.length;
    const work = data.left.map((row, i) => row.map((x, j) => `${x} ${sign} ${signedOperand(data.right[i]![j]!)}`));
    return <ExerciseCard title={vector ? 'Compute the coordinate vector' : 'Compute the matrix result'}>
        <p>{vector ? `Both column vectors use the same ordered standard basis in dimension ${rows}. Each row gives one basis component.`
            : 'Check that the row and column counts match.'} Compute {a} {sign} {b}.</p>
        <div className="flex flex-wrap items-center gap-6"><span>{a} = <MatrixDisplay entries={data.left} label="First operand"/></span>
            <span>{b} = <MatrixDisplay entries={data.right} label="Second operand"/></span></div>
        {payload.isSolutionView && <WorkedAnswer>
            <p>{vector ? `Both vectors have ${rows} components in the same basis.` : `Both matrices have ${rows} rows and ${cols} columns.`}
                {' '}{add ? 'Add' : 'Subtract'} the matching entries in the given order.</p>
            <p>{a} {sign} {b} = <MatrixDisplay entries={work} label="Corresponding scalar calculations"/> = <MatrixDisplay entries={data.result} label="Complete result"/></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const MatrixEntrywiseCompute = withConfig(MatrixEntrywiseComputeViewSchema, MatrixEntrywiseComputeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixEntrywiseCompute payload={payload}/>);
};
