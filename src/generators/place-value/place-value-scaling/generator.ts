import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {
    PlaceValueName,
    PlaceValueScalingPlace,
    PlaceValueScalingProblem
} from '../../../types/problems.ts';
import {
    PlaceValueScalingGeneratorConfig,
    PlaceValueScalingGeneratorSchema
} from './spec.ts';

const PLACE_NAMES: readonly PlaceValueName[] = [
    'ones',
    'tens',
    'hundreds',
    'thousands',
    'ten-thousands',
    'hundred-thousands'
];

const randomInteger = (minimum: number, maximum: number): number =>
    minimum + Math.floor(random() * (maximum - minimum + 1));

const createOtherDigit = (repeatedDigit: number, minimum: number): number => {
    const choices = Array.from({length: 10 - minimum}, (_, index) => index + minimum)
        .filter(digit => digit !== repeatedDigit);
    return choices[Math.floor(random() * choices.length)]!;
};

const createPlace = (
    repeatedDigit: number,
    exponent: 0 | 1 | 2 | 3 | 4 | 5
): PlaceValueScalingPlace => ({
    name: PLACE_NAMES[exponent]!,
    exponent,
    digitIndex: 5 - exponent,
    value: repeatedDigit * 10 ** exponent
});

export class PlaceValueScalingGenerator implements ProblemGenerator<
    PlaceValueScalingProblem,
    PlaceValueScalingGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PlaceValueScalingGeneratorSchema;

    generate(config: PlaceValueScalingGeneratorConfig): ProblemStub<PlaceValueScalingProblem> {
        validateConfigFields('place-value-scaling', config, ['profile']);
        validateConfigFields('place-value-scaling', config.profile!, ['range', 'largestDigits']);
        const range = config.profile!.range;
        if (!range || range.max !== 1000000 || ![0, 5, 10].includes(range.min)) {
            throw new GeneratorValidationError('place-value-scaling', 'Choose a supported scaling-quantity range.');
        }
        if (!(range.min < 10 ? config.profile!.largestDigits === 2
            : [3, 4, 'five-or-more'].includes(config.profile!.largestDigits))) {
            throw new GeneratorValidationError('place-value-scaling', 'Operand width does not support this range.');
        }
        const expected = createCanonicalNumericRange(1000000, range.min);
        if (range.maximumAbove !== expected.maximumAbove || range.minimumBelow !== expected.minimumBelow) {
            throw new GeneratorValidationError('place-value-scaling', 'Invalid canonical range witnesses.');
        }

        // The smallest assessed quantity is min(right-place value, 10). The other
        // digit glyphs retain their original domains and do not constrain this range.
        const repeatedDigit = range.min === 0 ? randomInteger(1, 4)
            : range.min === 5 ? randomInteger(5, 9) : randomInteger(1, 9);
        // The original position proposal is uniform. Its range-conditioned domain
        // depends only on the repeated pair, never on the incidental free digits.
        const leftDigitIndex = config.profile!.largestDigits === 'five-or-more' ? randomInteger(0, 1)
            : randomInteger(6 - config.profile!.largestDigits, 6 - config.profile!.largestDigits);
        const digitAt = (index: number): number =>
            index === leftDigitIndex || index === leftDigitIndex + 1
                ? repeatedDigit
                : createOtherDigit(repeatedDigit, index === 0 ? 1 : 0);
        const digits: PlaceValueScalingProblem['digits'] = [
            digitAt(0),
            digitAt(1),
            digitAt(2),
            digitAt(3),
            digitAt(4),
            digitAt(5)
        ];
        const number = digits.reduce((value, digit) => value * 10 + digit, 0);
        const leftExponent = (5 - leftDigitIndex) as PlaceValueScalingPlace['exponent'];
        const rightExponent = (leftExponent - 1) as PlaceValueScalingPlace['exponent'];
        const leftPlace = createPlace(repeatedDigit, leftExponent);
        const rightPlace = createPlace(repeatedDigit, rightExponent);

        return {
            data: {
                task: 'adjacent-place-scaling',
                number,
                digits,
                repeatedDigit,
                leftPlace,
                rightPlace,
                scaleFactor: 10
            }
        };
    }
}
