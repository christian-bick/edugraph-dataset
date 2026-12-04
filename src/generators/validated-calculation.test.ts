import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../lib/errors.ts';
import {withGeneratorValidation} from './validated-calculation.ts';

describe('generator-facing calculations', () => {
    it('passes arguments and results through and identifies invalid calculations', () => {
        const divide = withGeneratorValidation('ratio', (a: number, b: number) => {
            if (!b) throw new RangeError('Divisor must be nonzero.');
            return a / b;
        });
        expect(divide(9, 3)).toBe(3);
        expect(() => divide(9, 0)).toThrow(new GeneratorValidationError('ratio', 'Divisor must be nonzero.'));
        expect(() => divide(9, 0)).toThrow(GeneratorValidationError);
    });

    it('preserves other exceptions', () => {
        const original = new TypeError('An unexpected error');
        const calculate = withGeneratorValidation('ratio', () => { throw original; });
        try {
            calculate();
        } catch (error) {
            expect(error).toBe(original);
            return;
        }
        throw new Error('Expected the original exception.');
    });

    it('can attribute failures from a shared calculation to their domain', () => {
        const cause = new RangeError('Outside the domain');
        const calculate = withGeneratorValidation(error => error === cause ? 'source' : 'consumer', () => { throw cause; });
        expect(calculate).toThrow(new GeneratorValidationError('source', cause.message));
    });
});
