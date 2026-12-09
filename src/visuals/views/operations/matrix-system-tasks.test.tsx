import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {MatrixLinearSystemsProblem} from '../../../types/problems.ts';
import {inverseLinearSystem, isMatrixLinearSystems, representLinearSystem} from '../../../types/problem-guards/matrix-linear-system.ts';
import {squareMatrixCase} from '../../../types/problem-guards/square-matrix.ts';
import {InverseSystemSolve, LinearSystemMatrixForm, matrixSystemTranscript} from './matrix-system-tasks.tsx';

const q = (numerator: number, denominator = 1) => ({numerator, denominator});
const small = squareMatrixCase([[1,-1],[2,1]]);
const large = squareMatrixCase([[1,0,1],[0,2,1],[0,0,-1]]);
if (small.kind !== 'invertible' || large.kind !== 'invertible') throw new Error('Expected invertible fixtures.');
const data = {
    encoding: representLinearSystem(['z','x','y'], [[0,-2,1],[1,1,-1]], [[q(3)],[q(-2)]], [2,0,1]),
    hand: inverseLinearSystem(small, ['s','r'], [[q(2)],[q(1,2)]], [0,1]),
    tool: inverseLinearSystem(large, ['z','y','x'], [[q(3)],[q(1,2)],[q(-1,2)]], [1,2,0])
};

it('gives reordered scalar equations and asks for the coefficient, unknown and constant arrays', () => {
    const question = renderToStaticMarkup(<LinearSystemMatrixForm data={data} answer={false}/>);
    expect(question).toContain('y − 2x = 3');
    expect(question).toContain('z, x, y');
    expect(question).not.toContain('Coefficient matrix');
    const answer = renderToStaticMarkup(<LinearSystemMatrixForm data={data} answer/>);
    for (const text of ['Coefficient matrix','Ordered variable column','Constant column','(0)z + (−2)x + (1)y = 3']) expect(answer).toContain(text);
});
it.each([false,true])('finds the complete unique solution, left-multiplies and checks every equation', tool => {
    const question = renderToStaticMarkup(<InverseSystemSolve data={data} tool={tool} answer={false}/>);
    const answer = renderToStaticMarkup(<InverseSystemSolve data={data} tool={tool} answer/>);
    expect(question).not.toContain('Substituted values');
    expect(question).not.toContain('A.inv()');
    expect(answer).toContain('unique solution');
    expect(answer).toContain('Verified right-hand side');
    if (tool) {
        expect(question).toContain('computer algebra system');
        expect(answer).toContain('z = 3, y = 1/2, x = −1/2');
        expect(matrixSystemTranscript(data.tool)).toContain('b = Matrix([Rational(5, 2), Rational(1, 2), Rational(1, 2)])');
        expect(matrixSystemTranscript(data.tool)).toContain('[[5/2], [1/2], [1/2]] True');
    } else {
        expect(answer).toContain('Adjugate of A');
        expect(answer).toContain('s = 2, r = 1/2');
        expect(answer).not.toContain('SymPy');
    }
});
it.each([
    {}, {...data, encoding:{...data.encoding,variables:['z','x','x']}},
    {...data, encoding:{...data.encoding,equations:[...data.encoding.equations].reverse()}},
    {...data, encoding:{...data.encoding,coefficients:[[0,2,1],[1,1,-1]]}},
    {...data, hand:{...data.hand,system:{...data.hand.system,coefficients:[[1,1],[2,1]]}}},
    {...data, hand:{...data.hand,solution:[[q(1,2)],[q(2)]]}},
    {...data, tool:{...data.tool,checkedRightHandSide:[[q(1)],[q(2)],[q(3)]]}},
    {...data, hand:{...data.hand,matrix:{...small,determinant:0}}},
    {...data, hand:data.tool}
])('rejects mismatched variable order, signed coefficient, right side, inverse, dimension or solution', invalid => {
    expect(isMatrixLinearSystems(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<InverseSystemSolve data={invalid as MatrixLinearSystemsProblem} answer tool={false}/>)).toThrow();
});
