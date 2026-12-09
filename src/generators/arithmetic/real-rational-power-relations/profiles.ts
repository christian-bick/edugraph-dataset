import {Area, Scope} from 'edugraph-ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {RealRationalPowerProblem, SignedRational} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';

type Relation = 'root-power' | 'numeric-expression' | 'variable-expression';
type BaseProfile = {kind: 'number'; domain: 'positive' | 'negative' | 'zero'}
    | {kind: 'variable'; domain: 'positive' | 'negative' | 'nonnegative'};
type PowerCase = {
    relation: Relation;
    base: BaseProfile;
    exponent: SignedRational;
    rewrite: RealRationalPowerProblem['rewrite'];
};
type Profile = {labels: string[]; cases: PowerCase[]};

const relationLabels = {
    'root-power': [Area.Root, Area.AlgebraicExpression, Scope.IntegerExponent],
    'numeric-expression': [Area.ArithmeticExpression],
    'variable-expression': [Area.AlgebraicExpression, Area.AlgebraicEquivalence]
} as const;
const bases: Record<Relation, readonly BaseProfile[]> = {
    'root-power': [{kind: 'variable', domain: 'positive'}, {kind: 'variable', domain: 'negative'}],
    'numeric-expression': [{kind: 'number', domain: 'positive'}, {kind: 'number', domain: 'negative'}, {kind: 'number', domain: 'zero'}],
    'variable-expression': [{kind: 'variable', domain: 'positive'}, {kind: 'variable', domain: 'negative'}, {kind: 'variable', domain: 'nonnegative'}]
};
const exponentMagnitudes = [[1, 2], [3, 2], [1, 3], [2, 3], [4, 3], [3, 4], [2, 5], [5, 7]] as const;

const writtenExponent = (value: SignedRational): RequiredNumberQuantity => value.denominator === 1
    ? {form: 'integer', value: value.numerator} : {form: 'fraction', ...value};

function caseLabels({relation, base, exponent, rewrite}: PowerCase): string[] {
    const labels: string[] = [...relationLabels[relation]];
    const powerExponent = writtenExponent(exponent);
    if (rewrite.kind === 'combine-rational-powers') {
        const rootExponent = writtenExponent({numerator: 1, denominator: rewrite.radicalIndex});
        labels.push(...requiredNumberLabels([powerExponent, rootExponent, writtenExponent(rewrite.combined)],
            [[powerExponent, rootExponent]]));
        // A square root shows only its base; a higher root also shows its index.
        // The adjacent power shows its base and one fractional exponent.
        labels.push(rewrite.radicalIndex === 2 ? Scope.ThreeOperands : Scope.FourOperands);
    } else {
        labels.push(...requiredNumberLabels([powerExponent]));
        // The definition applies the outer integer power to the original fractional power.
        labels.push(relation === 'root-power' ? Scope.ThreeOperands : Scope.TwoOperands);
    }
    if (relation === 'numeric-expression') {
        labels.push(base.domain === 'negative' || exponent.numerator < 0 ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives);
        const zero = base.domain === 'zero' || (rewrite.kind === 'combine-rational-powers' && rewrite.combined.numerator === 0);
        labels.push(zero ? Scope.NumbersWithZero : Scope.NumbersWithoutZero);
    }
    // The required root index is an integer in every task, declared once in generalLabels.
    return labels.filter(label => label !== Scope.IntegerNumbers).sort();
}

function buildProfiles(): Profile[] {
    const groups = new Map<string, Profile>();
    for (const relation of Object.keys(bases) as Relation[]) {
        for (const base of bases[relation]) {
            const {domain} = base;
            for (const [magnitude, denominator] of exponentMagnitudes) {
                if (domain === 'negative' && denominator % 2 === 0) continue;
                const signs = domain === 'zero' || domain === 'nonnegative' ? [1] : [-1, 1];
                for (const sign of signs) {
                    const exponent = {numerator: sign * magnitude, denominator};
                    const indices = relation === 'root-power' ? [0] : domain === 'negative' ? [0, 3, 5] : [0, 2, 3, 5];
                    for (const radicalIndex of indices) {
                        const rewrite: PowerCase['rewrite'] = radicalIndex === 0 ? {kind: 'rational-power-to-radical'}
                            : {kind: 'combine-rational-powers', radicalIndex, combined: makeSignedRational(
                                denominator + exponent.numerator * radicalIndex, denominator * radicalIndex)};
                        const candidate = {relation, base, exponent, rewrite};
                        const labels = caseLabels(candidate);
                        const groupKey = JSON.stringify(labels);
                        const group = groups.get(groupKey);
                        if (group) group.cases.push(candidate);
                        else groups.set(groupKey, {labels, cases: [candidate]});
                    }
                }
            }
        }
    }
    return [...groups.values()];
}

/** Every draw from a group satisfies its entire pre-generation mathematical contract. */
export const powerProfiles = buildProfiles();
