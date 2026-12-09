import type {InverseSystemCase, ScalarSystemEquation} from '../../../types/matrix-linear-system-problems.ts';
import type {AlgebraicScalar, MatrixLinearSystemsProblem} from '../../../types/problems.ts';
import {isMatrixLinearSystems} from '../../../types/problem-guards/matrix-linear-system.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ExactMatrixDisplay} from './exact-matrix-display.tsx';
import {MatrixDisplay} from './matrix-rendering.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

type Props = {data: MatrixLinearSystemsProblem; answer: boolean};
const exact = (v: AlgebraicScalar) => exactNumericValue(v).replace('-', '−');
function validate(id: string, data: MatrixLinearSystemsProblem) {
    validateProblemData(id, data, ['encoding', 'hand', 'tool']);
    if (!isMatrixLinearSystems(data)) throw new ViewValidationError(id, 'The scalar equations, matrices and verified solution columns must agree.');
}

function equationText(eq: ScalarSystemEquation) {
    const terms = eq.terms.map(({coefficient, symbol}, i) => {
        const sign = coefficient < 0 ? (i === 0 ? '−' : ' − ') : (i === 0 ? '' : ' + ');
        return sign + (Math.abs(coefficient) === 1 ? '' : Math.abs(coefficient)) + symbol;
    });
    return terms.join('') + ' = ' + exact(eq.right);
}

export function LinearSystemMatrixForm({data, answer}: Props) {
    validate('linear-system-matrix-form', data);
    const {variables, coefficients, equations, rightHandSide} = data.encoding;
    return <ExerciseCard title="Write the system as a matrix equation">
        <div className="space-y-1 border-l-2 border-slate-400 pl-3 font-serif">{equations.map((eq, i) => <p key={i}>{equationText(eq)}</p>)}</div>
        <p>Use the column order {variables.join(', ')}. Write A<strong>x</strong> = <strong>b</strong> with the coefficients, unknowns
            and constants in their correct positions. Check the first row by expanding the product.</p>
        {answer && <WorkedAnswer>
            <p><ExactMatrixDisplay entries={coefficients} label="Coefficient matrix"/>
                <MatrixDisplay entries={variables.map(s => [s])} label="Ordered variable column"/> =
                <ExactMatrixDisplay entries={rightHandSide} label="Constant column"/></p>
            <p>The {coefficients.length} rows follow the equation order. Each of the {variables.length} columns follows the stated variable order.</p>
            <p>Row 1 gives {coefficients[0]!.map((n, j) => '(' + String(n).replace('-', '−') + ')' + variables[j]).join(' + ')} = {exact(equations[0]!.right)}.
                Collecting those terms gives {equationText(equations[0]!)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

/** Python inputs use Rational(p, q) so the displayed session never rounds a fractional constant. */
export function matrixSystemTranscript(a: InverseSystemCase): string {
    const literal = (v: AlgebraicScalar) => v.denominator === 1 ? String(v.numerator) : 'Rational(' + v.numerator + ', ' + v.denominator + ')';
    const columnOutput = (rows: typeof a.solution) => '[' + rows.map(([v]) => '[' + exactNumericValue(v!) + ']').join(', ') + ']';
    const size = a.system.variables.length;
    return ['>>> from sympy import Matrix, Rational', '>>> A = Matrix(' + JSON.stringify(a.matrix.entries) + ')',
        '>>> b = Matrix([' + a.system.rightHandSide.map(([v]) => literal(v!)).join(', ') + '])',
        '>>> print(A.shape, b.shape)', '(' + size + ', ' + size + ') (' + size + ', 1)',
        '>>> x = A.inv()*b', '>>> print(x.tolist())', columnOutput(a.solution),
        '>>> print((A*x).tolist(), A*x == b)', columnOutput(a.checkedRightHandSide) + ' True'].join('\n');
}

export function InverseSystemSolve({data, answer, tool}: Props & {tool: boolean}) {
    validate('inverse-system-solve', data);
    const a = tool ? data.tool : data.hand;
    const {variables, rightHandSide} = a.system;
    return <ExerciseCard title="Solve the system using the inverse">
        <p>In A<strong>x</strong> = <strong>b</strong>, the unknowns in <strong>x</strong> are ordered {variables.join(', ')}.</p>
        <p>A = <ExactMatrixDisplay entries={a.matrix.entries} label="Matrix A"/>,
            {' '}<strong>b</strong> = <ExactMatrixDisplay entries={rightHandSide} label="Given right-hand side"/>.</p>
        <p>{tool ? 'Use a computer algebra system and record the exact input and output.' : 'Find the inverse by hand.'}
            {' '}Use the inverse to find each unknown. Check the solution in the original system.</p>
        {answer && <WorkedAnswer>
            <p>Since det(A) = {String(a.matrix.determinant).replace('-', '−')} ≠ 0, the system has a unique solution.
                Left-multiplying both sides by A<sup>−1</sup> gives <strong>x</strong> = A<sup>−1</sup><strong>b</strong>.</p>
            {tool ? <section className="rounded bg-slate-900 p-3 text-white" aria-label="Computer algebra session">
                <p className="mb-1 text-sm font-semibold">SymPy</p><pre className="whitespace-pre-wrap break-words text-sm">{matrixSystemTranscript(a)}</pre></section>
                : <><p>A<sup>−1</sup> = (1/({String(a.matrix.determinant).replace('-', '−')})) <ExactMatrixDisplay entries={a.matrix.adjugate} label="Adjugate of A"/>.
                    Its product with <strong>b</strong> is</p>
                <p><ExactMatrixDisplay entries={a.matrix.inverse} label="Exact inverse"/>
                    <ExactMatrixDisplay entries={rightHandSide} label="Column multiplied on the right"/> =
                    <ExactMatrixDisplay entries={a.solution} label="Solution column"/>.</p></>}
            <p><strong>{variables.map((symbol,i) => symbol + ' = ' + exact(a.solution[i]![0]!)).join(', ')}</strong></p>
            <p>Check all original equations by multiplying A by this column.</p>
            <p><ExactMatrixDisplay entries={a.matrix.entries} label="Original coefficients"/>
                <ExactMatrixDisplay entries={a.solution} label="Substituted values"/> =
                <ExactMatrixDisplay entries={a.checkedRightHandSide} label="Verified right-hand side"/> = <strong>b</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
