import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionDivisionContext, FractionDivisionRelationProblem, FractionQuotientValue} from '../../../types/problems.ts';
import {pick, rational} from '../../ratio/helpers.ts';
import {FractionDivisionRelationsGeneratorSchema, type FractionDivisionRelationsGeneratorConfig} from './spec.ts';
import {random} from '../../../lib/random.ts';
import {divisionOperandProfiles} from './operand-profiles.ts';
import {divisionGroupMeasures} from './numeric-domain.ts';
import {sampleDivisionNumberProfile} from './number-profiles.ts';

function commonUnitModel(
    dividend: FractionQuotientValue, divisor: FractionQuotientValue
): FractionDivisionRelationProblem['model'] {
    const measures = divisionGroupMeasures(dividend, divisor);
    const {dividendTicks, divisorTicks, completeGroups, remainderTicks} = measures;
    const groupCount = completeGroups + (remainderTicks > 0 ? 1 : 0);
    const groups = Array.from({length: groupCount}, (_, index) => ({
        startTick: index * divisorTicks,
        endTick: (index + 1) * divisorTicks,
        filledTicks: Math.min(divisorTicks, dividendTicks - index * divisorTicks)
    }));
    return {
        kind: 'common-unit-groups', ...measures, groups
    };
}

function physicalContext(
    dividend: FractionQuotientValue, divisor: FractionQuotientValue, quotient: FractionQuotientValue
): FractionDivisionContext {
    const sideRatioNumerator = divisor.numerator * quotient.denominator;
    const sideRatioDenominator = quotient.numerator * divisor.denominator;
    const rectangleFits = dividend.numerator > 0
        && sideRatioNumerator <= 6 * sideRatioDenominator
        && sideRatioDenominator <= 6 * sideRatioNumerator;
    const kind = pick(rectangleFits
        ? ['sharing', 'measured-groups', 'rectangle'] as const
        : ['sharing', 'measured-groups'] as const);
    if (kind === 'rectangle') {
        return {kind, lengthUnit: 'meter', areaUnit: 'square meter', area: dividend, firstSide: divisor, secondSide: quotient};
    }
    if (kind === 'sharing') {
        return {
            kind, material: 'juice', measureUnit: 'liter', groupUnit: 'batch',
            totalMeasure: dividend, groupCount: divisor, measurePerGroup: quotient
        };
    }
    return {
        kind, material: 'juice', measureUnit: 'liter', groupUnit: 'serving',
        totalMeasure: dividend, groupCount: quotient, measurePerGroup: divisor
    };
}

export class FractionDivisionRelationsGenerator implements ProblemGenerator<
    FractionDivisionRelationProblem, FractionDivisionRelationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionDivisionRelationsGeneratorSchema;

    generate(config: FractionDivisionRelationsGeneratorConfig): ProblemStub<FractionDivisionRelationProblem> {
        validateConfigFields('fraction-division-relations', config, ['numberProfile', 'withEquation']);
        if (typeof config.withEquation !== 'boolean') {
            throw new GeneratorValidationError('fraction-division-relations', 'Mathematical witness choices must be resolved booleans.');
        }
        const profile = config.numberProfile!;
        const {dividend, divisor} = sampleDivisionNumberProfile(profile, random);
        const operandProfile = divisionOperandProfiles[profile.operandProfile].kind;
        const reciprocal = {numerator: divisor.denominator, denominator: divisor.numerator};
        const reciprocalProduct = {
            numerator: dividend.numerator * reciprocal.numerator,
            denominator: dividend.denominator * reciprocal.denominator
        };
        const quotient = rational(reciprocalProduct.numerator, reciprocalProduct.denominator);
        const context = physicalContext(dividend, divisor, quotient);
        const firstFactor = context.kind === 'measured-groups' ? quotient : divisor;
        const secondFactor = context.kind === 'measured-groups' ? divisor : quotient;
        return {data: {
            kind: 'fraction-division-relation', operandProfile,
            dividend, divisor, quotient, reciprocal, reciprocalProduct,
            inverse: {quotientFactor: quotient, divisorFactor: divisor, reconstructedDividend: dividend},
            model: commonUnitModel(dividend, divisor), context,
            ...(config.withEquation ? {equationWitness: {firstFactor, secondFactor, product: dividend}} : {}),
            ...(profile.withMultiplication ? {multiplicationWitness: {
                unreducedProduct: {
                    numerator: quotient.numerator * divisor.numerator,
                    denominator: quotient.denominator * divisor.denominator
                },
                reconstructedDividend: dividend
            }} : {})
        }};
    }
}
