import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {computeTaskFingerprint} from '../../../lib/generation.ts';
import {getRandomState, setSeed, withoutRandomness} from '../../../lib/random.ts';
import {resolveStaticSchemaChoices} from '../../../lib/static-schema-resolution.ts';
import {patternDomain} from './domain.ts';
import {patternProfiles} from './range-profile.ts';
import {ArithmeticPatternsGeneratorSchema as schema} from './spec.ts';

describe('arithmetic-patterns static annotation proof', () => {
    it('preserves every sequence, endpoint and conditional probability while resolving exact widths', () => {
        const masses = new Map<string, number>();
        const transitions = new Set<string>();
        const widths = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand];
        setSeed(987);
        const state = getRandomState();
        for (const {labels, value, weight} of patternProfiles) {
            const resolution = withoutRandomness(() => resolveStaticSchemaChoices(schema, labels, {profile: labels}));
            expect(resolution).toMatchObject({status: 'resolved', config: {profile: value}});
            const {operation, property, range} = value;
            const domain = patternDomain(operation, property, range);
            const feature = labels.includes(Area.EmergentFeatureRecognition);
            const generate = labels.includes(Area.PatternGeneration);
            const key = JSON.stringify([operation, property, range, feature, generate]);
            masses.set(key, (masses.get(key) ?? 0) + weight);
            expect(weight / value.transitions.length).toBeCloseTo(1 / domain.length / (feature ? 1 : 3));
            for (const {index, selectedTermIndex: slot} of value.transitions) {
                const data = domain[index]!;
                const transition = JSON.stringify([key, index, slot]);
                expect(transitions.has(transition)).toBe(false);
                transitions.add(transition);
                if (feature) expect(slot).toBe(property && !generate ? undefined : 3);
                else expect([2, 3, 4]).toContain(slot);
                const expected = new Set<Scope>();
                if (data.lawWitness) expected.add(Scope.SingleDigitLargestOperand);
                if (slot !== undefined) {
                    const operand = data.recurrence.kind === 'position-multiple' ? slot : data.terms[slot - 1]!;
                    expected.add(operand < 10 ? Scope.SingleDigitLargestOperand :
                        operand < 100 ? Scope.TwoDigitLargestOperand : Scope.ThreeDigitLargestOperand);
                }
                expect(new Set(widths.filter(label => labels.includes(label)))).toEqual(expected);
                expect(labels.includes(Scope.ThreeOperands)).toBe(property === 'associative' || property === 'distributive');
                expect(labels.includes(Scope.FourOperands)).toBe(property === 'distributive');
            }
        }
        expect(getRandomState()).toBe(state);
        expect(masses.size).toBe(20 * 3);
        for (const mass of masses.values()) expect(mass).toBeCloseTo(1);
        expect(transitions.size).toBe(81 * 5);
    });

    it('keeps different requested terms on the same sequence distinct in sampling', () => {
        const profile = patternProfiles.find(({labels}) => labels.includes(Scope.ThreeDigitLargestOperand)
            && labels.includes(Scope.NumbersSmaller10000))!.value;
        const data = patternDomain(profile.operation, profile.property, profile.range)[0]!;
        expect(data.terms).toEqual([5, 20, 80, 320, 1280]);
        expect(profile.transitions).toEqual([{index: 0, selectedTermIndex: 4}]);
        expect(new Set([2, 3, 4].map(selectedTermIndex => computeTaskFingerprint({...data, selectedTermIndex}, {}))).size).toBe(3);
    });
});
