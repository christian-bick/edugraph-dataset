import {hypothesisTestContexts, type HypothesisTestReport, type HypothesisTestSettings} from '../hypothesis-test-report.ts';
import type {SignedRational} from '../problems.ts';
import {affineScalar} from './algebra-affine.ts';
import {binomialTerms} from './binomial-expansion.ts';
import {compareSignedRationals, isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord, isSafeInteger} from './values.ts';

function isProbability(value: unknown): value is SignedRational {
    return isCanonicalSignedRational(value) && value.numerator > 0 && value.numerator < value.denominator;
}

function isSettings(value: unknown): value is HypothesisTestSettings {
    if (!isRecord(value)) return false;
    const {context, trials, observed, nullRate, alternativeRate, level} = value;
    return hypothesisTestContexts.some(known => known === context) && isSafeInteger(trials) && trials >= 4 && trials <= 8 &&
        isSafeInteger(observed) && observed >= 0 && observed <= trials && isProbability(level) &&
        isProbability(nullRate) && nullRate.denominator <= 8 && isProbability(alternativeRate) && alternativeRate.denominator <= 8 &&
        compareSignedRationals(nullRate, alternativeRate) < 0;
}

/** Integer binomial coefficients count ordered success/failure sequences. With p = a/b,
 * weighting each k row by a^k(b − a)^(n − k) makes the common denominator b^n. */
function upperTails(trials: number, rate: SignedRational): readonly SignedRational[] {
    const {numerator, denominator} = rate;
    const terms = binomialTerms(trials, denominator - numerator, numerator);
    const total = BigInt(denominator) ** BigInt(trials);
    let sum = 0n;
    return terms.toReversed().map(term => {
        sum += BigInt(term.coefficient);
        return affineScalar(sum, total);
    }).reverse();
}

function complement(value: SignedRational): SignedRational {
    return affineScalar(BigInt(value.denominator - value.numerator), BigInt(value.denominator));
}

export function buildHypothesisTestReport(settings: HypothesisTestSettings): HypothesisTestReport {
    if (!isSettings(settings)) throw new RangeError('Expected a bounded binomial model with a concrete higher alternative.');
    const {trials, observed, nullRate, alternativeRate, level} = settings;
    const underNull = upperTails(trials, nullRate);
    const rejectionAt = underNull.findIndex(tail => compareSignedRationals(tail, level) <= 0);
    if (rejectionAt < 1) throw new RangeError('The test level must admit a nonempty proper rejection region.');
    const power = upperTails(trials, alternativeRate)[rejectionAt]!;
    return {kind: 'binomial-hypothesis-test', ...settings, rejectionAt, pValue: underNull[observed]!,
        typeOne: underNull[rejectionAt]!, typeTwo: complement(power), power};
}

export function isHypothesisTestReport(value: unknown): value is HypothesisTestReport {
    if (!isRecord(value) || value.kind !== 'binomial-hypothesis-test') return false;
    const record = value;
    if (!isSettings(value)) return false;
    try {
        const expected = buildHypothesisTestReport(value);
        return record.rejectionAt === expected.rejectionAt && (['pValue', 'typeOne', 'typeTwo', 'power'] as const).every(field => {
            const probability = record[field];
            return isCanonicalSignedRational(probability) && compareSignedRationals(probability, expected[field]) === 0;
        });
    } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
    }
}
