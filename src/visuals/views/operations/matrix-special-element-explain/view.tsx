import {createRoot} from 'react-dom/client';
import type {Matrix} from '../../../../types/matrix-problems.ts';
import type {MatrixProductProblem} from '../../../../types/matrix-product-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMatrixSpecialElements} from '../../../../types/problem-guards/matrix-special-elements.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {MatrixDisplay, signedOperand} from '../matrix-rendering.tsx';
import {MatrixSpecialElementExplainViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'matrix-special-element-explain';
const size = (a: Matrix) => a.length + ' × ' + a[0]!.length;
const identityName = (n: number) => 'I' + String.fromCharCode(0x2080 + n);
const topLeft = (p: MatrixProductProblem) => p.left[0]!.map((n, k) =>
    signedOperand(n) + ' · ' + signedOperand(p.right[k]![0]!)).join(' + ') + ' = ' + p.result[0]![0];

function GivenMatrix({symbol, a}: {symbol: string; a: Matrix}) {
    return <p>{symbol} = <MatrixDisplay entries={a} label={'Matrix ' + symbol}/> <span className="text-sm">({size(a)})</span></p>;
}
export function MatrixSpecialElementExplainCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['role','leftAction','rightAction']);
    if (!isMatrixSpecialElements(data)) throw new ViewValidationError(id, 'Check the special matrices, factor order, dimensions and resulting entries.');
    const {role,leftAction,rightAction} = data, a = rightAction.left;
    const add = role === 'zero-addition', identity = role === 'multiplicative-identity';
    const l = add ? 'O' : identity ? identityName(a.length) : 'L';
    const r = add ? 'O' : identity ? identityName(a[0]!.length) : 'R';
    const leftExpression = l + (add ? ' + A' : 'A'), rightExpression = (add ? 'A + ' : 'A') + r;
    const first = signedOperand(a[0]![0]!);
    return <ExerciseCard title={add ? 'Explain what adding the zero matrix does' :
        identity ? 'Explain what multiplying by an identity matrix does' : 'Explain what multiplying by a zero matrix does'}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <GivenMatrix symbol="A" a={a}/><GivenMatrix symbol={l} a={leftAction.left}/>
            {l !== r && <GivenMatrix symbol={r} a={rightAction.right}/>}
        </div>
        <p>Describe the entries and dimensions of {leftExpression} and {rightExpression}. Explain the role of the
            {' '}{identity ? 'identity' : 'zero'} matrix on each side by comparing it with {add ? 'adding zero to' :
            identity ? 'multiplying one by' : 'multiplying zero by'} a number.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <p>{leftExpression} = <MatrixDisplay entries={leftAction.result} label="Left action result"/>
                    <span className="text-sm"> ({size(leftAction.result)})</span></p>
                <p>{rightExpression} = <MatrixDisplay entries={rightAction.result} label="Right action result"/>
                    <span className="text-sm"> ({size(rightAction.result)})</span></p>
            </div>
            {role === 'zero-addition' ? <>
                <p>At the top left, 0 + {first} = {first} + 0 = {a[0]![0]}. Every position follows the same scalar addition rule.</p>
                <p>O must have the same shape as A for entrywise addition. It is the additive identity on either side.</p>
            </> : <>
                <p>Row 1 times column 1 gives {topLeft(data.leftAction)} in {leftExpression}
                    {' '}and {topLeft(data.rightAction)} in {rightExpression}.</p>
                {identity ? <p>Each row of the left identity picks out the corresponding row of A. Each column of the right identity
                    picks out the corresponding column of A. The diagonal ones keep each entry and the zeros discard the other terms,
                    just as 1 · {first} = {first} · 1 = {a[0]![0]}.</p>
                    : <p>Every dot-product term has a zero factor, just as 0 · {first} = {first} · 0 = 0.
                        Both products are zero matrices. The row count comes from the left factor and the column count from the right factor.</p>}
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(MatrixSpecialElementExplainViewSchema, MatrixSpecialElementExplainCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
