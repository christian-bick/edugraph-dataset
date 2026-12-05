import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionQuotientProblem, FractionQuotientValue} from '../../../types/problems.ts';
import {
    FractionQuotientModelGeneratorConfig,
    FractionQuotientModelGeneratorSchema
} from './spec.ts';
import type {QuotientRangePair} from './numeric-domain.ts';
import {quotientNumberProfiles} from './number-profiles.ts';

type Common = Pick<FractionQuotientProblem,
    'kind' | 'dividend' | 'divisor' | 'quotient' | 'inverse' | 'equationWitness' | 'multiplicationWitness'>;


const value = (numerator: number, denominator = 1): FractionQuotientValue =>
    ({numerator, denominator});

const material = (): 'ribbon' | 'rope' => random() < 0.5 ? 'ribbon' : 'rope';

/** The optional records are mathematical equalities; neither selects a learner task. */
function common(
    dividend: FractionQuotientValue,
    divisor: FractionQuotientValue,
    quotient: FractionQuotientValue,
    relation: 'sharing' | 'group-count',
    withEquation: boolean,
    withMultiplication: boolean
): Common {
    const inverse = {
        quotientFactor: quotient,
        divisorFactor: divisor,
        reconstructedDividend: dividend
    };
    const equationWitness = withEquation ? {
        totalMeasure: dividend,
        groupCount: relation === 'sharing' ? divisor : quotient,
        measurePerGroup: relation === 'sharing' ? quotient : divisor
    } : undefined;
    const multiplicationWitness = withMultiplication ? {
        unreducedProduct: value(
            quotient.numerator * divisor.numerator,
            quotient.denominator * divisor.denominator
        ),
        reconstructedDividend: dividend
    } : undefined;
    return {
        kind: 'fraction-quotient', dividend, divisor, quotient, inverse,
        ...(equationWitness ? {equationWitness} : {}),
        ...(multiplicationWitness ? {multiplicationWitness} : {})
    };
}

function wholeByWhole(withEquation: boolean, [wholeUnitCount, recipientCount]: QuotientRangePair): FractionQuotientProblem {
    return {
        ...common(value(wholeUnitCount), value(recipientCount),
            value(wholeUnitCount, recipientCount), 'sharing', withEquation, false),
        orientation: 'whole-by-whole',
        model: {
            kind: 'equal-sharing', wholeUnitCount, recipientCount,
            partsPerWhole: recipientCount,
            totalParts: wholeUnitCount * recipientCount,
            partsPerRecipient: wholeUnitCount
        },
        story: {material: material(), measureUnit: 'meter', recipientUnit: 'person'}
    };
}

function wholeByUnitFraction(withEquation: boolean, withMultiplication: boolean,
    [wholeUnitCount, partsPerWhole]: QuotientRangePair): FractionQuotientProblem {
    const groupCount = wholeUnitCount * partsPerWhole;
    return {
        ...common(value(wholeUnitCount), value(1, partsPerWhole),
            value(groupCount), 'group-count', withEquation, withMultiplication),
        orientation: 'whole-by-unit-fraction',
        model: {kind: 'unit-part-group-count', wholeUnitCount, partsPerWhole, groupCount},
        story: {material: material(), measureUnit: 'meter', groupUnit: 'piece'}
    };
}

export class FractionQuotientModelGenerator implements ProblemGenerator<
    FractionQuotientProblem,
    FractionQuotientModelGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionQuotientModelGeneratorSchema;

    generate(config: FractionQuotientModelGeneratorConfig): ProblemStub<FractionQuotientProblem> {
        validateConfigFields('fraction-quotient-model', config, ['numberProfile']);
        const profile = config.numberProfile!;
        const admitted = Array.isArray(profile.pairs) && quotientNumberProfiles.find(({value}) => value.relation === profile.relation
            && value.numericProfile === profile.numericProfile && value.upper === profile.upper
            && value.pairs.length === profile.pairs.length
            && value.pairs.every(([first, second], index) => first === profile.pairs[index]?.[0] && second === profile.pairs[index]?.[1]));
        if (!admitted) throw new GeneratorValidationError('fraction-quotient-model', 'Choose an admitted quotient number profile.');
        const pair = admitted.value.pairs[Math.floor(random() * admitted.value.pairs.length)]!;
        switch (admitted.value.relation) {
            case 'fraction-as-quotient': return {data: wholeByWhole(false, pair)};
            case 'whole-sharing-equation': return {data: wholeByWhole(true, pair)};
            case 'unit-divisor-basic': return {data: wholeByUnitFraction(false, false, pair)};
            case 'unit-divisor-inverse': return {data: wholeByUnitFraction(false, true, pair)};
            case 'unit-divisor-equation': return {data: wholeByUnitFraction(true, false, pair)};
        }
    }
}
