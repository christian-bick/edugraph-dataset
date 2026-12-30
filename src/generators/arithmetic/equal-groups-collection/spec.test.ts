import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {getRandomState, setSeed, withoutRandomness} from '../../../lib/random.ts';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {EqualGroupsCollectionGenerator} from './generator.ts';
import {EqualGroupsCollectionGeneratorSchema as schema, spec} from './spec.ts';
import {equalGroupsProfiles, equalGroupsRangeProfiles, equalGroupsRangeLabels} from './range-profile.ts';

describe('EqualGroupsCollectionGenerator spec integration', () => {
    const generator = new EqualGroupsCollectionGenerator();

    it.each([
        [Area.Multiplication, 'multiplication'],
        [Area.PartitiveDivision, 'partitive-division'],
        [Area.QuotativeDivision, 'quotative-division']
    ] as const)('resolves %s interpretation targets', (area, operation) => {
        const stub = generateWithLabels(generator, [
            area,
            Scope.EqualShares,
            Scope.PhysicalNumbers,
            Scope.NumbersSmaller100,
            Ability.Interpretation
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.operation).toBe(operation);
        expect(stub!.labels).toContain(area);
    });

    it('declares five nonempty profiles, with upper100 optional strongest lower5', () => {
        expect(spec.generalLabels).not.toContain(Scope.NumbersSmaller100);
        expect(equalGroupsRangeLabels).not.toContain(Scope.NumbersLargerZero);
        expect(equalGroupsRangeProfiles.map(({range}) => [range.min, range.max]))
            .toEqual([[0, 5], [0, 10], [0, 20], [0, 100], [5, 100]]);
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const [domain] = normalizeSchemaChoices({range: schema.range}, [Scope.NumbersSmaller100], 'generator');
        expect(domain.alternatives).toHaveLength(4);
        expect(domain.alternatives.filter(choice => choice.labels.includes(Scope.NumbersLarger5))).toHaveLength(2);
        const [all] = normalizeSchemaChoices({range: schema.range}, [], 'generator');
        expect(all.alternatives).toHaveLength(11);
    });

    it('resolves every supported operation/profile deterministically before generation', () => {
        for (const operation of [Area.Multiplication, Area.PartitiveDivision, Area.QuotativeDivision]) {
            for (const {labels, range} of equalGroupsProfiles) {
                if ((operation === Area.Multiplication) !== (range.dividendDigits === 0)) continue;
                setSeed(`${operation}-${labels.join('|')}`);
                const state = getRandomState();
                const resolved = withoutRandomness(() => resolveSchemaChoices(schema, [operation, ...labels], {
                    operation: [operation], range: labels
                }));
                expect(getRandomState()).toBe(state);
                expect(resolved.config.range).toEqual(range);
                const {data} = generator.generate(resolved.config);
                if (operation === Area.Multiplication) {
                    expect(labels).not.toContain(Scope.IntegerDividend);
                    expect(labels).toContain(Scope.SingleDigitLargestOperand);
                } else {
                    expect(labels).toEqual(expect.arrayContaining([Scope.IntegerDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
                        data.total < 10 ? Scope.SingleDigitDividend : Scope.TwoDigitDividend,
                        data.total < 10 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand]));
                }
                expect(hasCanonicalRangeWitness([data.groupCount, data.groupSize, data.total, data.answer], range)).toBe(true);
                const direct = generateWithLabels(generator, [operation, ...labels]);
                expect(direct!.labels).toEqual(expect.arrayContaining(labels));
                expect(hasCanonicalRangeWitness([direct!.data.groupCount, direct!.data.groupSize, direct!.data.total], range)).toBe(true);
            }
        }
    });
});
