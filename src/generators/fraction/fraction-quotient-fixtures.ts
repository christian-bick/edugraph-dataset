import {random} from '../../lib/random.ts';
import type {FractionPartitionQuotientProblem, FractionQuotientContent} from '../../types/problems.ts';
import {FractionQuotientModelGenerator} from './fraction-quotient-model/generator.ts';
import {quotientNumberProfiles, type QuotientRelation} from './fraction-quotient-model/number-profiles.ts';
import type {QuotientNumericProfile} from './fraction-quotient-model/numeric-profiles.ts';
import {buildUnitPartitionProblem, type UnitSharingProfile} from './fraction-unit-sharing-domain.ts';

type FixtureConfig = {relationProfile: QuotientRelation | UnitSharingProfile;
    numericProfile: QuotientNumericProfile; range: {max: number}};

export function quotientFixtureProfile(relation: QuotientRelation, numericProfile: QuotientNumericProfile, upper: number) {
    const choices = quotientNumberProfiles.filter(({value}) => value.relation === relation
        && value.numericProfile === numericProfile && value.upper === upper);
    if (!choices.length) throw new Error('No matching quotient fixture profile.');
    let remaining = random();
    return (choices.find(({mass}) => (remaining -= mass) < 0) ?? choices.at(-1)!).value;
}

export function generateQuotientFixture(relation: QuotientRelation, numericProfile: QuotientNumericProfile, upper: number) {
    return new FractionQuotientModelGenerator().generate({numberProfile: quotientFixtureProfile(relation, numericProfile, upper)});
}
/** Test fixtures retain the original unit draw law independently of canonical bands. */
export class FractionQuotientFixtureGenerator {
    generate(config: FixtureConfig): {data: FractionPartitionQuotientProblem} {
        if (config.relationProfile?.startsWith('unit-dividend-')) {
            const b = 2 + Math.floor(random() * 5), n = 2 + Math.floor(random() * 5);
            return {data: buildUnitPartitionProblem(b, n, config.relationProfile as UnitSharingProfile, random() < 0.5 ? 'ribbon' : 'rope')};
        }
        return generateQuotientFixture(config.relationProfile as QuotientRelation, config.numericProfile, config.range.max);
    }
}

export function sharingFixture(data: FractionPartitionQuotientProblem): FractionQuotientContent {
    if (data.kind !== 'fraction-unit-partition') return data;
    const {model, ...relations} = data;
    return {...relations, kind: 'fraction-unit-sharing', recipientCount: model.recipientCount};
}
