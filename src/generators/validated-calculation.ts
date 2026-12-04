import {GeneratorValidationError} from '../lib/errors.ts';

/** Present domain errors from shared exact calculations through the generator's public API. */
export function withGeneratorValidation<Args extends unknown[], Result>(
    generatorId: string | ((error: RangeError) => string), calculate: (...args: Args) => Result
): (...args: Args) => Result {
    return (...args) => {
        try {
            return calculate(...args);
        } catch (error) {
            if (error instanceof RangeError) {
                const source = typeof generatorId === 'string' ? generatorId : generatorId(error);
                throw new GeneratorValidationError(source, error.message);
            }
            throw error;
        }
    };
}
