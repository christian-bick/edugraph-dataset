import type {SquareMatrixInvertibilityProblem} from '../../../types/problems.ts';
import type {SquareMatrixCase} from '../../../types/square-matrix-problems.ts';
import {isSquareMatrixInvertibility} from '../../../types/problem-guards/square-matrix.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ExactMatrixDisplay} from './exact-matrix-display.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

type Props = {data: SquareMatrixInvertibilityProblem; answer: boolean};
const n = (value: number) => String(value).replace('-', '−');
const factor = (value: number) => value < 0 ? `(${n(value)})` : n(value);
function validate(id: string, data: SquareMatrixInvertibilityProblem) {
    validateProblemData(id, data, ['twoByTwo', 'higherOrder']);
    if (!isSquareMatrixInvertibility(data)) throw new ViewValidationError(id, 'The square matrix, determinant, inverse or singularity witness must agree.');
}

export function MatrixInvertibilityInfer({data, answer, premise}: Props & {premise: 'determinant' | 'invertibility'}) {
    validate('matrix-invertibility-infer', data);
    const a = data.twoByTwo, invertible = a.kind === 'invertible';
    const status = invertible ? 'has a multiplicative inverse' : 'has no multiplicative inverse';
    return <ExerciseCard title="Infer from the determinant criterion">
        <p>Consider the rational matrix A = <ExactMatrixDisplay entries={a.entries} label="Matrix A"/>.</p>
        <p>{premise === 'determinant' ? <>You are given det(A) = {n(a.determinant)}. What does this tell you about the existence of A<sup>−1</sup>?</>
            : <>You are given that A {status}. What can you conclude about whether det(A) is zero?</>} Explain the implication you used.</p>
        {answer && <WorkedAnswer><p>A square matrix over the rationals has a two-sided inverse exactly when its determinant is nonzero.</p>
            <p>{premise === 'determinant' ? <>Because det(A) = {n(a.determinant)}{invertible && ' ≠ 0'}, A <strong>{status}</strong>.</>
                : <>Because A {status}, <strong>det(A) {invertible ? '≠' : '='} 0</strong>.</>}</p></WorkedAnswer>}
    </ExerciseCard>;
}

/** Reproducible SymPy commands: its Python-list representation preserves exact rational entries. */
export function matrixInverseTranscript(a: SquareMatrixCase): string {
    const pythonMatrix = (rows: readonly (readonly string[])[]) => '[' + rows.map(row => '[' + row.join(', ') + ']').join(', ') + ']';
    const input = pythonMatrix(a.entries.map(row => row.map(String)));
    const output = a.kind === 'singular' ? 'Singular matrix' : pythonMatrix(a.inverse.map(row => row.map(exactNumericValue)));
    const lines = ['>>> from sympy import Matrix, eye', `>>> A = Matrix(${input})`, '>>> print(A.det())', String(a.determinant),
        '>>> B = A.inv() if A.det() != 0 else None', ">>> print(B.tolist() if B is not None else 'Singular matrix')", output];
    if (a.kind === 'invertible') lines.push(`>>> print((A*B == eye(${a.entries.length}), B*A == eye(${a.entries.length})))`, '(True, True)');
    return lines.join('\n');
}

function Kernel({a}: {a: Extract<SquareMatrixCase,{kind:'singular'}>}) {
    return <p>For v = <ExactMatrixDisplay entries={a.nullVector.map(v => [v])} label="Nonzero column vector"/>,
        Av = <ExactMatrixDisplay entries={a.image.map(v => [v])} label="Zero column vector"/>.
        Since v is nonzero, A sends distinct inputs v and 0 to the same output. It has no inverse.</p>;
}

export function MatrixInverseComputation({data, answer, tool}: Props & {tool: boolean}) {
    validate('matrix-inverse-computation', data);
    const a = tool ? data.higherOrder : data.twoByTwo;
    const [first, second] = a.entries;
    return <ExerciseCard title="Find the matrix inverse if it exists">
        <p>Let A = <ExactMatrixDisplay entries={a.entries} label="Matrix A"/> over the rationals ({a.entries.length} × {a.entries.length}).</p>
        <p>{tool ? 'Use a computer algebra system. Record the command and its exact output.' : 'Compute the determinant and use it to find the inverse.'}
            {' '}Verify an inverse in both multiplication orders, or show why A is singular.</p>
        {answer && <WorkedAnswer>
            {tool ? <section aria-label="Computer algebra session" className="rounded bg-slate-900 p-3 text-white">
                <p className="mb-1 text-sm font-semibold">SymPy</p><pre className="whitespace-pre-wrap break-words text-sm">{matrixInverseTranscript(a)}</pre></section>
                : <p>det(A) = {factor(first![0]!)} · {factor(second![1]!)} − {factor(first![1]!)} · {factor(second![0]!)} = {n(a.determinant)}.</p>}
            {a.kind === 'singular' ? <Kernel a={a}/> : <>
                <p>A<sup>−1</sup> = {!tool && <>(1/{factor(a.determinant)}) <ExactMatrixDisplay entries={a.adjugate} label="Adjugate of A"/> = </>}
                    <ExactMatrixDisplay entries={a.inverse} label="Exact inverse"/></p>
                <p>AA<sup>−1</sup> = A<sup>−1</sup>A = <ExactMatrixDisplay entries={a.leftIdentity} label="Identity matrix"/>.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
