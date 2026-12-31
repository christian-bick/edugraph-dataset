import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {propertyShortcutEvidence} from '../../../types/arithmetic-property-shortcuts.ts';
import type {ArithmeticPropertyProblem} from '../../../types/problems.ts';
import {canSampleCanonicalTriple, sampleCanonicalTriple} from '../canonical-triple-sampling.ts';
import {ArithmeticPropertyRelationsGenerator} from './generator.ts';
import {strategicPropertyDomain, usesStrategicPropertyDomain} from './strategic-domain.ts';

const laws = [
    ['addition', 'commutative'], ['addition', 'associative'],
    ['multiplication', 'commutative'], ['multiplication', 'associative'], ['multiplication', 'distributive']
] as const;
const widths = [{smallest: 1, largest: 1}, {smallest: 1, largest: 2},
    {smallest: 2, largest: 2}, {smallest: 1, largest: 3}];

const generator = new ArithmeticPropertyRelationsGenerator();
const ranges = canonicalRangeProfiles.filter(profile => profile.range.max === 100);
const profiles = laws.flatMap(([operation, propertyLaw]) =>
    ranges.flatMap(({range}) => widths.map(operandWidths => ({
        operation, propertyLaw, range, operandWidths, requireZero: false, requireMultipleOf10: false, requireTwoDigitOperands: false,
        useCommutativeLaw: propertyLaw === 'commutative',
        useAssociativeLaw: propertyLaw === 'associative',
        useDistributiveLaw: propertyLaw === 'distributive'
    })))
).filter(config => canSampleCanonicalTriple(config) && usesStrategicPropertyDomain(config));

describe('shared arithmetical property witnesses', () => {
    it.each(profiles)('proves legal $operation $propertyLaw witnesses in profile %# and preserves strategic draws', config => {
        const {operation, propertyLaw, range, operandWidths} = config;
        const domain = strategicPropertyDomain(config, propertyLaw, operation);
        expect(domain.length).toBeGreaterThan(1);
        const invalid = domain.find(data => {
            const values = [data.num1, data.num2, data.num3];
            const digitCounts = values.map(value => String(value).length);
            return !propertyShortcutEvidence(data) || !hasCanonicalRangeWitness([...values, data.answer], range)
                || Math.min(...digitCounts) !== operandWidths.smallest || Math.max(...digitCounts) !== operandWidths.largest
                || propertyLaw === 'commutative' && (data.num1 === data.num2 || data.num1 === data.num3);
        });
        expect(invalid).toBeUndefined();
        for (let seed = 0; seed < 16; seed++) {
            setSeed(seed);
            const original = sampleCanonicalTriple(config) as ArithmeticPropertyProblem;
            const continuation = getRandomState();
            setSeed(seed);
            const candidate = generator.generate({...config, operation: operation === 'addition' ? Area.Addition : Area.Multiplication})!.data;
            expect(propertyShortcutEvidence(candidate)).toBeDefined();
            if (propertyShortcutEvidence(original)) {
                expect(candidate).toEqual(original);
                expect(getRandomState()).toBe(continuation);
            }
        }
    });

    it('includes all eligible profiles and all six mathematical explanations', () => {
        expect(profiles).toHaveLength(20);
        const reasons = new Set(profiles.flatMap(config => strategicPropertyDomain(config, config.propertyLaw, config.operation)
            .map(data => propertyShortcutEvidence(data)?.reason)));
        expect(reasons).toEqual(new Set(['round-sum', 'double', 'power-of-ten-product', 'fewer-digit-products',
            'single-digit-products', 'tens-and-ones-products']));
    });
});
