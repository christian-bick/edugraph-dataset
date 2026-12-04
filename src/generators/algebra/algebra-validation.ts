import {AlgebraEvidenceError} from '../../types/problem-guards/algebra-evidence-error.ts';
import {withGeneratorValidation} from '../validated-calculation.ts';

/** Preserve the originating family when a builder delegates part of its proof to another family. */
export function withAlgebraValidation<Args extends unknown[], Result>(family: string, calculate: (...args: Args) => Result) {
    return withGeneratorValidation(error => error instanceof AlgebraEvidenceError ? error.family : family, calculate);
}
