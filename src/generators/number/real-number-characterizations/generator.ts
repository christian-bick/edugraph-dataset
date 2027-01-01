import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalDecimalTraceEnd, RealNumberCharacterizationProblem} from '../../../types/problems.ts';
import type {NestedIntervalCompletenessProblem} from '../../../types/real-number-problems.ts';
import {decimalDivisionStep} from '../../arithmetic/decimal-division-step-helpers.ts';
import {RealNumberCharacterizationsGeneratorSchema, type RealNumberCharacterizationsGeneratorConfig} from './spec.ts';

const ID = 'real-number-characterizations';
const decimalPlaces = [1, 2, 3];
// Give both rational ending behaviours frequent coverage alongside irrational refinement.
const intervalProfiles = ['recurring', 'recurring', 'radical', 'terminating', 'terminating'] as const;
const recurringFractions = [[1, 3], [2, 3], [1, 6], [1, 9], [2, 9], [1, 11], [2, 15], [7, 33]] as const;
const terminatingFractions = [[1, 4], [3, 4], [2, 5], [3, 5], [7, 20], [9, 20], [7, 25], [12, 25]] as const;

function decimalInterval(lower: number, places: number) {
    const scale = 10 ** places;
    return {lower: (lower / scale).toFixed(places), upper: ((lower + 1) / scale).toFixed(places), digit: lower % 10};
}

function fractionIntervals(numerator: number, denominator: number): RealNumberCharacterizationProblem {
    const sourceDigits = Array.from(String(numerator), Number);
    const decimalIndex = sourceDigits.length;
    const firstColumn = decimalIndex - 1;
    const stream = {sourceDigits, decimalIndex, firstColumn, divisor: BigInt(denominator)};
    const integerStep = decimalDivisionStep(stream, firstColumn, 0n, Number);
    const remainders = [integerStep.remainder];
    const intervals: ReturnType<typeof decimalInterval>[] = [];
    let prefix = integerStep.quotientDigit;
    let end: RationalDecimalTraceEnd | undefined;
    for (const places of decimalPlaces) {
        const {remainder, quotientDigit} = decimalDivisionStep(stream, firstColumn + places, BigInt(remainders[places - 1]!), Number);
        const firstOccurrence = remainders.indexOf(remainder);
        if (!end && remainder === 0) {
            end = {kind: 'terminating'};
        } else if (!end && firstOccurrence !== -1) {
            end = {kind: 'recurring', fractionalStart: firstOccurrence, cycleLength: places - firstOccurrence,
                repeatedRemainder: remainder};
        }
        remainders.push(remainder);
        prefix = prefix * 10 + quotientDigit;
        intervals.push(decimalInterval(prefix, places));
    }
    if (!end) throw new GeneratorValidationError(ID, 'Choose a fraction whose decimal terminates or repeats within three places.');
    return {kind: 'real-decimal-intervals', representation: 'fraction', value: numerator + '/' + denominator,
        intervals, division: {remainders, end}};
}

function diagonalIntervals(): NestedIntervalCompletenessProblem {
    const depth = 3 + Math.floor(random() * 3);
    const intervals: NestedIntervalCompletenessProblem['intervals'][number][] = [];
    let lower = 1;
    for (let places = 0; places <= depth; places++) {
        const denominator = 10 ** places;
        const squaredDiagonal = 2 * denominator * denominator;
        // Start at the previous lower endpoint at the new scale and find the next decimal cell by squaring.
        while ((lower + 1) ** 2 < squaredDiagonal) lower++;
        intervals.push({lower, upper: lower + 1, denominator, places});
        lower *= 10;
    }
    return {kind: 'real-nested-intervals', sideLength: 1, radicand: 2, intervals};
}

export class RealNumberCharacterizationsGenerator implements ProblemGenerator<
    RealNumberCharacterizationProblem, RealNumberCharacterizationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RealNumberCharacterizationsGeneratorSchema;

    generate(config: RealNumberCharacterizationsGeneratorConfig): ProblemStub<RealNumberCharacterizationProblem> {
        validateConfigFields(ID, config, ['domain']);
        switch (config.domain) {
            case 'nonperiodic': {
                const firstRunLength = 1 + Math.floor(random() * 3);
                const displayedDigits = [0, 1, 2, 3].map(index => '1' + '0'.repeat(firstRunLength + index)).join('') + '1';
                return {data: {kind: 'nonperiodic-decimal', displayedDigits, firstRunLength}};
            }
            case 'root': {
                const representations = ['radical', 'equation', 'diagonal'] as const;
                return {data: {kind: 'root-rationality', radicand: 2,
                    representation: representations[Math.floor(random() * representations.length)]!}};
            }
            case 'intervals': {
                const profile = intervalProfiles[Math.floor(random() * intervalProfiles.length)]!;
                if (profile === 'radical') {
                    const radicand = 2 + Math.floor(random() * 2);
                    const intervals = decimalPlaces.map(places =>
                        decimalInterval(Math.floor(Math.sqrt(radicand * 100 ** places)), places));
                    return {data: {kind: 'real-decimal-intervals', representation: 'radical', value: '√' + radicand, intervals}};
                }
                const fractions = profile === 'recurring' ? recurringFractions : terminatingFractions;
                const [numerator, denominator] = fractions[Math.floor(random() * fractions.length)]!;
                return {data: fractionIntervals(numerator, denominator)};
            }
            case 'nested-completeness':
                return {data: diagonalIntervals()};
            default:
                throw new GeneratorValidationError(ID, 'Expected a supported real-number domain.');
        }
    }
}
