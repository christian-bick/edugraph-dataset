import {describe, expect, it} from 'vitest';
import {AffineProportionalityCandidatesGenerator} from '../../generators/algebra/affine-proportionality-candidates/generator.ts';
import {ProportionalityCandidatesGenerator} from '../../generators/algebra/proportionality-candidates/generator.ts';
import {setSeed} from '../../lib/random.ts';
import {isProportionalityClassificationProblem} from './proportionality-classification.ts';

describe('proportionality classification evidence', () => {
    it('accepts both supported affine cases and excludes unselected evidence', () => {
        const generator = new AffineProportionalityCandidatesGenerator();
        const kinds = new Set<string>();
        for (let seed = 0; seed < 16; seed++) {
            setSeed(seed);
            const {data} = generator.generate({});
            expect(isProportionalityClassificationProblem(data)).toBe(true);
            kinds.add(data.proportionClassification!.kind);
            expect(isProportionalityClassificationProblem({...data, proportionClassification: undefined})).toBe(false);
        }
        expect(kinds).toEqual(new Set(['constant-ratio', 'different-ratios']));
    });

    it('rejects incorrect ratios, an incorrect quadratic, and changed curve control geometry', () => {
        setSeed(12);
        const {data} = new ProportionalityCandidatesGenerator().generate({range: 5});
        expect(isProportionalityClassificationProblem(data)).toBe(true);
        const {kind, ratioChecks} = data.proportionClassification;
        expect(isProportionalityClassificationProblem({
            ...data,
            proportionClassification: {kind, ratioChecks: [ratioChecks[0], ratioChecks[0]]}
        })).toBe(false);
        expect(isProportionalityClassificationProblem({
            ...data,
            proportionClassification: {
                kind,
                ratioChecks: [{...ratioChecks[0], ratio: {numerator: 8, denominator: 1}}, ratioChecks[1]]
            }
        })).toBe(false);
        expect(isProportionalityClassificationProblem({...data, coefficient: {numerator: 4, denominator: 1}})).toBe(false);
        expect(isProportionalityClassificationProblem({...data, exponent: data.exponent === 1 ? 2 : 1})).toBe(false);
        expect(isProportionalityClassificationProblem({
            ...data, curve: {...data.curve, control: data.curve.start}
        })).toBe(false);
    });
});
