import type {Matrix} from '../../../types/matrix-problems.ts';
import type {MatrixProductLawProblem} from '../../../types/matrix-law-problems.ts';
import {isMatrixProductLawProblem} from '../../../types/problem-guards/matrix-product-law.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {MatrixDisplay, signedOperand} from './matrix-rendering.tsx';

export function validateProductLaw(id: string, data: unknown): asserts data is MatrixProductLawProblem {
    validateProblemData(id, data, ['a', 'b', 'c', 'ab', 'ba', 'mismatch', 'identity']);
    if (!isMatrixProductLawProblem(data)) throw new ViewValidationError(id, 'Expected valid square-matrix law evidence.');
}
export function NamedMatrices({items}: {items: readonly (readonly [string, Matrix])[]}) {
    return <div className="flex flex-wrap items-center gap-x-6 gap-y-2">{items.map(([name, entries]) =>
        <span key={name}>{name} = <MatrixDisplay entries={entries} label={name}/></span>)}</div>;
}
export function dotExpression(a: Matrix, b: Matrix, row: number, column: number) {
    return a[row]!.map((n, k) => `${signedOperand(n)} · ${signedOperand(b[k]![column]!)}`).join(' + ');
}
