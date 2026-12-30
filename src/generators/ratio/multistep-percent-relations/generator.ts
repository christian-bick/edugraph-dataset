import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {LinkedPercentAdjustment, MultistepPercentProblem, MultistepPercentRelation} from '../../../types/problems.ts';
import {pick, rational} from '../helpers.ts';
import {comparisonBases, gapFractions, interestRates, interestYears, linkedAdjustments, startingAmounts} from './numeric-domain.ts';
import {MultistepPercentRelationsGeneratorSchema, type MultistepPercentRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'multistep-percent-relations';
const hundredthsToValue = (amount: number) => rational(amount, 100);

function percentageRelation(base: number, amount: number): MultistepPercentRelation {
    return {
        base: hundredthsToValue(base),
        factor: rational(amount, base),
        percent: rational(amount * 100, base),
        amount: hundredthsToValue(amount)
    };
}

function adjust(base: number, operation: LinkedPercentAdjustment['operation'], percent: number): LinkedPercentAdjustment {
    const amount = base * percent / 100;
    const result = operation === 'increase' ? base + amount : operation === 'decrease' ? base - amount : amount;
    return {rate: percentageRelation(base, amount), operation, result: hundredthsToValue(result)};
}

function rateApplication(kind: 'simple-interest' | 'linked-percent-adjustments'): MultistepPercentProblem {
    const profile = kind === 'simple-interest' ? undefined : pick(linkedAdjustments);
    const base = pick(startingAmounts) * 100;
    if (profile === undefined) {
        const annualInterest = base * pick(interestRates) / 100;
        const years = pick(interestYears);
        const totalInterest = annualInterest * years;
        return {
            kind: 'simple-interest',
            annual: percentageRelation(base, annualInterest),
            years,
            totalInterest: hundredthsToValue(totalInterest),
            finalBalance: hundredthsToValue(base + totalInterest)
        };
    }

    const first = adjust(base, profile.firstOperation, pick(profile.firstRates));
    const secondBase = first.result.numerator * 100 / first.result.denominator;
    return {
        kind: 'linked-percent-adjustments',
        context: profile.context,
        first,
        second: adjust(secondBase, profile.secondOperation, pick(profile.secondRates))
    };
}

function rateDetermination(kind: 'percent-change' | 'percent-error'): MultistepPercentProblem {
    const base = pick(comparisonBases) * 100;
    const [numerator, denominator] = pick(gapFractions);
    const gap = base * numerator / denominator;
    const comparison = pick(['above', 'below'] as const);
    const observed = comparison === 'above' ? base + gap : base - gap;
    return {
        kind,
        rate: percentageRelation(base, gap),
        observed: hundredthsToValue(observed),
        comparison,
        unit: kind === 'percent-error' ? 'meters' : 'dollars'
    };
}

export class MultistepPercentRelationsGenerator implements ProblemGenerator<MultistepPercentProblem, MultistepPercentRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MultistepPercentRelationsGeneratorSchema;

    generate(config: MultistepPercentRelationsGeneratorConfig): ProblemStub<MultistepPercentProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'simple-interest':
            case 'linked-percent-adjustments':
                return {data: rateApplication(config.profile)};
            case 'percent-change':
            case 'percent-error':
                return {data: rateDetermination(config.profile)};
            default:
                throw new GeneratorValidationError(generatorId, 'Choose a supported multistep percent profile.');
        }
    }
}
