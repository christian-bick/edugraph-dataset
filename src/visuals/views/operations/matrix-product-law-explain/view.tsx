import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {NamedMatrices, validateProductLaw} from '../matrix-law-rendering.tsx';
import {MatrixProductLawExplainViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-product-law-explain';
export function MatrixProductLawExplainCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProductLaw(id, data);
    const {a, b, c, identity} = data;
    const associative = identity.kind === 'associativity', left = identity.kind === 'left-distributivity';
    const original = associative ? '(AB)C' : left ? 'A(B + C)' : '(A + B)C';
    const equivalent = associative ? 'A(BC)' : left ? 'AB + AC' : 'AC + BC';
    return <ExerciseCard title={associative ? 'Explain a matrix regrouping' : 'Explain a matrix expansion'}>
        <NamedMatrices items={[[ 'A', a ], [ 'B', b ], [ 'C', c ]]}/>
        <p>{associative ? 'Regroup' : 'Expand'} {original}, keeping the factors in order. Show that the two forms give
            the same matrix and explain why the row–column calculation permits this step.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-serif text-xl" data-role="matrix-law">{original} = {equivalent}</p>
            {identity.kind === 'associativity' ? <>
                <NamedMatrices items={[[ 'AB', data.ab ], [ 'BC', identity.bc ]]}/>
                <NamedMatrices items={[[ '(AB)C', identity.regroupedLeft ], [ 'A(BC)', identity.regroupedRight ]]}/>
                <p>Each entry (i, j) sums the same products a<sub>ir</sub>b<sub>rs</sub>c<sub>sj</sub> over r and s.
                    Forming AB first sums over r first. Forming BC first sums over s first. The factors stay in the order A, B, C.</p>
            </> : <>
                <NamedMatrices items={[[ left ? 'B + C' : 'A + B', identity.innerSum ], [ left ? 'AB' : 'AC', identity.firstTerm ],
                    [ left ? 'AC' : 'BC', identity.secondTerm ]]}/>
                <NamedMatrices items={[[ original, identity.factoredResult ], [ equivalent, identity.expandedResult ]]}/>
                <p>{left ? 'Column j of B + C is the sum of column j of B and column j of C. Taking its dot product with row i of A gives the sum of the corresponding entries of AB and AC. A stays on the left.'
                    : 'Row i of A + B is the sum of row i of A and row i of B. Taking its dot product with column j of C gives the sum of the corresponding entries of AC and BC. C stays on the right.'}</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const MatrixProductLawExplain = withConfig(MatrixProductLawExplainViewSchema, MatrixProductLawExplainCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixProductLawExplain payload={payload}/>);
};
