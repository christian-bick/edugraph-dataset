import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {decimalNumerators, type DecimalNumeratorGroup} from './domain.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {DecimalNotationProblem, DecimalNotationValue} from '../../../types/problems.ts';
import {
    DecimalNotationGeneratorConfig,
    DecimalNotationGeneratorSchema
} from './spec.ts';

const makeValue = (denominator: 10 | 100, numeratorGroup: DecimalNumeratorGroup): DecimalNotationValue => {
    // The original denominator draw precedes the numerator draw for every projection.
    random();
    const numerators = decimalNumerators(denominator, numeratorGroup);
    const numerator = numerators[Math.floor(random() * numerators.length)]!;
    return {
        numerator,
        denominator,
        wholeDigit: 0,
        tenthsDigit: denominator === 10 ? numerator : Math.floor(numerator / 10),
        hundredthsDigit: denominator === 10 ? null : numerator % 10,
        hundredthsNumerator: denominator === 10 ? numerator * 10 : numerator
    };
};

export class DecimalNotationGenerator implements ProblemGenerator<
    DecimalNotationProblem,
    DecimalNotationGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = DecimalNotationGeneratorSchema;

    generate(config: DecimalNotationGeneratorConfig): ProblemStub<DecimalNotationProblem> {
        validateConfigFields('decimal-notation', config, ['numberProfile']);
        if (Object.keys(config).some(key => key !== 'numberProfile')) {
            throw new GeneratorValidationError(
                'decimal-notation',
                'The configuration contains an unexpected field.'
            );
        }
        const {range, numeratorGroup} = config.numberProfile!;
        if (!['all', 'unit', 'non-unit'].includes(numeratorGroup))
            throw new GeneratorValidationError('decimal-notation', 'Choose an admitted decimal numeral profile.');
        const expected = range && [10, 100].includes(range.max) ? createCanonicalNumericRange(range.max) : null;
        if (!expected || Object.keys(range).length !== 4
            || Object.entries(expected).some(([key, value]) => range[key as keyof typeof range] !== value)) {
            throw new GeneratorValidationError('decimal-notation', 'Expected a canonical tenths or hundredths range.');
        }

        return {
            data: {
                task: 'decimal-notation',
                sharedWhole: 1,
                relation: 'equal',
                value: makeValue(range.max as 10 | 100, numeratorGroup)
            }
        };
    }
}
