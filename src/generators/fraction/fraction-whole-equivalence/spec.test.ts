import {describe, expect, it} from 'vitest';
import {Scope} from 'edugraph-ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {spec as view} from '../../../visuals/views/fractions/fractions-whole-equivalence/spec.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {FractionWholeEquivalenceGenerator} from './generator.ts';
import {spec, FractionWholeEquivalenceGeneratorSchema as schema} from './spec.ts';

describe('fraction-whole-equivalence schema', () => {
    it('supports a named single denominator while rejecting an explicit relation between fractional operands', () => {
        const supported = (label: string) => planModelCompatibility({id: 'whole-fraction', labels: [label]},
            {...spec, schema, spec}, {...view, schema: {}, spec: view}).supported;
        expect(supported(Scope.QuarterFractions)).toBe(true);
        expect(supported(Scope.CommonDenominator)).toBe(false);
        expect(supported(Scope.RelatedFractions)).toBe(false);
    });
    it('always emits its declared family, including for a broad target', () => {
        const generator = new FractionWholeEquivalenceGenerator();
        for (const labels of [[], [...spec.generalLabels]]) {
            expect(generateWithLabels(generator, labels)!.data.task).toBe('represent-whole-as-fraction');
        }
    });
});
