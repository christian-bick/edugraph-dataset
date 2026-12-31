import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels, resolvedAnnotationAreas} from '../../../lib/final-annotations.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {spec as explanation} from '../../../visuals/views/operations/rational-exponent-definition-explanation/spec.ts';
import {spec as rewriteView} from '../../../visuals/views/operations/radical-rational-power-rewrite/spec.ts';
import {powerProfiles} from './profiles.ts';
import {spec} from './spec.ts';

it('gives each case exactly its assessed exponent quantities, displayed input cardinality and numeric polarity', () => {
    const cases = new Set<string>();
    for (const {labels, cases: members} of powerProfiles) {
        expect(members.length).toBeGreaterThan(0);
        const claims = [...spec.generalLabels, ...labels];
        const view = claims.includes(Area.Root) ? explanation : rewriteView;
        const sample = [...claims, ...view.generalLabels];
        const gate = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId,
            kind: 'sample', labels: finalizeAnnotationLabels(sample), resolvedAreas: resolvedAnnotationAreas(sample)});
        expect(gate.failures).toEqual([]);
        for (const item of members) {
            const key = JSON.stringify(item);
            expect(cases.has(key)).toBe(false);
            cases.add(key);
            const {base, exponent, rewrite, relation} = item;
            const numeric = base.kind === 'number';
            const definition = relation === 'root-power';
            const product = rewrite.kind === 'combine-rational-powers';
            const expected: string[] = definition ? [Area.Root, Area.AlgebraicExpression, Scope.IntegerExponent]
                : numeric ? [Area.ArithmeticExpression] : [Area.AlgebraicExpression, Area.AlgebraicEquivalence];
            const terms: RequiredNumberQuantity[] = [{form: 'integer', value: exponent.denominator}, {form: 'fraction', ...exponent}];
            if (product) {
                terms.push({form: 'fraction', numerator: 1, denominator: rewrite.radicalIndex});
                terms.push(rewrite.combined.denominator > 1 ? {form: 'fraction', ...rewrite.combined}
                    : {form: 'integer', value: rewrite.combined.numerator});
            }
            expected.push(...requiredNumberLabels(terms, product ? [terms.slice(1, 3)] : []));
            const count = product ? 3 + Number(rewrite.radicalIndex > 2) : definition ? 3 : 2;
            expected.push([Scope.TwoOperands, Scope.ThreeOperands, Scope.FourOperands][count - 2]!);
            if (numeric) {
                const values = [base.domain === 'zero' ? 0 : base.domain === 'negative' ? -1 : 1, exponent.numerator];
                if (product) values.push(1, rewrite.combined.numerator);
                expected.push(Math.min(...values) < 0 ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives);
                expected.push(values.includes(0) ? Scope.NumbersWithZero : Scope.NumbersWithoutZero);
            }
            expect(finalizeAnnotationLabels(claims)).toEqual(finalizeAnnotationLabels(
                [Area.ExponentLaws, Area.RootIndex, Scope.FractionExponent, ...expected]));
        }
    }
});
