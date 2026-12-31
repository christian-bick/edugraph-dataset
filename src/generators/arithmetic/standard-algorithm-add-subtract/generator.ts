import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {StandardAlgorithmProblem} from '../../../types/problems.ts';
import {buildStandardAddSubtractProblem} from '../standard-add-subtract-work.ts';
import {
    StandardAlgorithmAddSubtractGeneratorConfig,
    StandardAlgorithmAddSubtractGeneratorSchema
} from './spec.ts';
import {isZeroFreeStandardAlgorithm} from './zero-arithmetic.ts';

const forcedRegroupingEndDigits = [5, 6, 7, 8, 9] as const;

/** Selects uniformly from all integers in the interval whose ones digit is 5 through 9. */
const randomRegroupingOperand = (minimum: number, maximum: number): number | null => {
    const progressions = forcedRegroupingEndDigits.map(endDigit => {
        const remainder = ((minimum % 10) + 10) % 10;
        const first = minimum + ((endDigit - remainder + 10) % 10);
        return {
            first,
            count: first <= maximum ? Math.floor((maximum - first) / 10) + 1 : 0
        };
    });
    const total = progressions.reduce((sum, progression) => sum + progression.count, 0);
    if (total === 0) return null;

    let selectedIndex = Math.floor(random() * total);
    for (const progression of progressions) {
        if (selectedIndex < progression.count) return progression.first + selectedIndex * 10;
        selectedIndex -= progression.count;
    }
    return null;
};

export class StandardAlgorithmAddSubtractGenerator implements ProblemGenerator<
    StandardAlgorithmProblem,
    StandardAlgorithmAddSubtractGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = StandardAlgorithmAddSubtractGeneratorSchema;

    generate(
        config: StandardAlgorithmAddSubtractGeneratorConfig
    ): ProblemStub<StandardAlgorithmProblem> | null {
        validateConfigFields('standard-algorithm-add-subtract', config, ['operation', 'range']);

        const operation = config.operation!;
        if (operation !== 'addition' && operation !== 'subtraction') {
            throw new GeneratorValidationError(
                'standard-algorithm-add-subtract',
                `Unsupported operation "${operation}".`
            );
        }

        const range = config.range!;
        if (typeof range !== 'object' || range === null || range.min !== 0
            || ![1000, 10000, 100000, 1000000].includes(range.max)) {
            throw new GeneratorValidationError('standard-algorithm-add-subtract', 'Expected a reviewed canonical upper bound without a positive lower descriptor.');
        }
        const expected = createCanonicalNumericRange(range.max);
        if (range.maximumAbove !== expected.maximumAbove || range.minimumBelow !== expected.minimumBelow) {
            throw new GeneratorValidationError('standard-algorithm-add-subtract', 'Canonical range witnesses are missing or inconsistent.');
        }
        const minimum = 1;
        const maximum = range.max - 1;
        const maximumDigitCount = String(maximum).length;

        // Keeping both operands at the maximum permitted digit width prevents a leading
        // overflow column while still giving the view three to six aligned columns.
        const fullWidthMinimum = Math.max(minimum, 10 ** (maximumDigitCount - 1));
        for (let attempt = 0; attempt < 100; attempt++) {
            const firstOperand = randomRegroupingOperand(fullWidthMinimum, Math.floor(maximum / 2));
            if (firstOperand === null) return null;
            const secondOperand = randomRegroupingOperand(fullWidthMinimum, maximum - firstOperand);
            if (secondOperand === null) continue;
            const data = operation === 'addition'
                ? buildStandardAddSubtractProblem(operation, firstOperand, secondOperand)
                : buildStandardAddSubtractProblem(operation, firstOperand + secondOperand, firstOperand);
            if (isZeroFreeStandardAlgorithm(data)) return {data};
        }
        return null;
    }
}
