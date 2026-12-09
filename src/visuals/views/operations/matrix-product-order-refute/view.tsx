import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {dotExpression, NamedMatrices, validateProductLaw} from '../matrix-law-rendering.tsx';
import {MatrixProductOrderRefuteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-product-order-refute';
export function MatrixProductOrderRefuteCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProductLaw(id, data);
    const {a, b, ab, ba, mismatch: {row, column}} = data;
    return <ExerciseCard title="Does every pair of square matrices commute?">
        <p>Someone claims that AB = BA for every pair of same-size square matrices. Use these matrices to write a counterexample argument.
            Compute both products, identify one entry that differs, and explain what that difference establishes.</p>
        <NamedMatrices items={[[ 'A', a ], [ 'B', b ]]}/>
        {payload.isSolutionView && <WorkedAnswer>
            <NamedMatrices items={[[ 'AB', ab ], [ 'BA', ba ]]}/>
            <p>At row {row + 1}, column {column + 1}, AB gives {dotExpression(a, b, row, column)} = {ab[row]![column]},
                while BA gives {dotExpression(b, a, row, column)} = {ba[row]![column]}.</p>
            <p>These are same-size square matrices, and the unequal entries imply AB ≠ BA.
                One such pair refutes the claim that every pair commutes.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const MatrixProductOrderRefute = withConfig(MatrixProductOrderRefuteViewSchema, MatrixProductOrderRefuteCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MatrixProductOrderRefute payload={payload}/>);
};
