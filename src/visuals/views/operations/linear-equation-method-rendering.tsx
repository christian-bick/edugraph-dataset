import type {LinearEquationSide} from '../../../types/equation-method-problems.ts';
import type {FunctionIntersectionProblem} from '../../../types/function-intersection-problems.ts';
import {isExactLinearIntersection} from '../../../types/problem-guards/equation-method.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

export function validateExactLinearIntersection(id: string, data: unknown): asserts data is FunctionIntersectionProblem {
    validateProblemData(id, data, ['kind', 'family', 'domain', 'curves', 'table', 'roots']);
    if (!isExactLinearIntersection(data)) throw new ViewValidationError(id, 'Expected affine graphs with an exact half-grid intersection.');
}

export const equationNumber = (n: number) => String(n).replace('-', '−');

export function affineSideText({slope, intercept}: LinearEquationSide, variable = 'x'): string {
    const coefficient = Math.abs(slope) === 1 ? '' : Math.abs(slope);
    const signedConstant = intercept < 0 ? ' − ' : ' + ';
    return `${slope < 0 ? '−' : ''}${coefficient}${variable}${intercept === 0 ? '' : signedConstant + Math.abs(intercept)}`;
}

export function sheetSideFormula({slope, intercept}: LinearEquationSide): string {
    return `=${slope}*A2${intercept === 0 ? '' : intercept > 0 ? '+' + intercept : intercept}`;
}

export function LinearEquationPremise({sides}: {sides: readonly [LinearEquationSide, LinearEquationSide]}) {
    return <p className="rounded-lg bg-slate-100 px-4 py-2 text-center font-serif text-2xl" data-role="given-linear-equation">
        {affineSideText(sides[0])} = {affineSideText(sides[1])}
    </p>;
}
