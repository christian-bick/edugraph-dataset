import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {patternDomain, patternQuantities} from './domain.ts';
import {ArithmeticPatternsGenerator} from './generator.ts';
import {patternProfiles, ruleDescriptionProfiles} from './range-profile.ts';
import {ArithmeticPatternsGeneratorSchema as schema} from './spec.ts';

const generator = new ArithmeticPatternsGenerator();
const largestWidths = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand];

describe('completed arithmetic rule-description profiles', () => {
    it('covers each completed source sequence once with exact operand widths and range', () => {
        const frames = new Set<string>();
        const conditionalMasses = new Map<string, number>();
        for (const {labels, value, weight} of ruleDescriptionProfiles) {
            const {operation, property, range, transitions} = value;
            expect(property).toBe(false);
            const source = patternDomain(operation, property, range);
            const branch = `${operation}:${range.min}:${range.max}`;
            conditionalMasses.set(branch, (conditionalMasses.get(branch) ?? 0) + weight);
            expect(weight / transitions.length).toBeCloseTo(1 / source.length);

            const request = [...labels, Area.GenerativeRuleRecognition];
            expect(resolveSchemaChoices(schema, request, {profile: labels}).config.profile).toEqual(value);
            expect(normalizeSchemaChoices(schema, request, 'generator')[0]!.alternatives).toHaveLength(1);
            expect(labels).not.toContain(Area.PatternGeneration);
            expect(labels).not.toContain(Area.EmergentFeatureRecognition);
            expect(labels).not.toContain(Area.GenerativeRuleRecognition);

            for (const {index, selectedTermIndex} of transitions) {
                expect(selectedTermIndex).toBeUndefined();
                const pattern = source[index]!;
                const {recurrence, terms} = pattern;
                expect(pattern.lawWitness).toBeUndefined();
                expect(recurrence.kind).toBe(operation === 'addition' ? 'add-constant' : 'multiply-constant');
                if (recurrence.kind === 'position-multiple') throw new Error('Expected a constant transition.');
                expect(terms[0]).toBe(recurrence.start);
                expect(hasCanonicalRangeWitness(patternQuantities(pattern), range)).toBe(true);
                const expected = new Set(terms.slice(0, -1).map((current, position) => {
                    expect(terms[position + 1]).toBe(operation === 'addition'
                        ? current + recurrence.operand : current * recurrence.operand);
                    const largest = Math.max(current, recurrence.operand);
                    return largestWidths[String(largest).length - 1];
                }));
                expect(new Set(largestWidths.filter(label => labels.includes(label)))).toEqual(expected);
                const key = `${operation}:${recurrence.start}:${recurrence.operand}`;
                expect(frames.has(key)).toBe(false);
                frames.add(key);
            }
        }
        expect(frames.size).toBe(36);
        for (const mass of conditionalMasses.values()) expect(mass).toBeCloseTo(1);
    });

    it.each([Area.Addition, Area.Multiplication])('draws the complete requested %s recurrence with no selected term or law', area => {
        for (let seed = 0; seed < 16; seed++) {
            setSeed(seed);
            const draw = generateWithLabels(generator, [area, Area.GenerativeRuleRecognition])!;
            expect(draw.data.terms.length).toBeGreaterThanOrEqual(5);
            expect(draw.data.selectedTermIndex).toBeUndefined();
            expect(draw.data.lawWitness).toBeUndefined();
            expect(draw.labels).toContain(area);
            expect(draw.labels).not.toContain(Area.GenerativeRuleRecognition);
        }
    });

    it('keeps the original and completed recurrence contexts disjoint', () => {
        const originalChoices = new Set(patternProfiles.map(({labels}) => JSON.stringify([...labels].sort())));
        const legacy = normalizeSchemaChoices(schema, [Area.Addition], 'generator')[0]!.alternatives;
        expect(legacy.length).toBeGreaterThan(0);
        expect(legacy.every(choice => originalChoices.has(JSON.stringify(choice.labels)))).toBe(true);
        for (const area of [Area.PatternGeneration, Area.EmergentFeatureRecognition, Area.CommutativeLaw]) {
            const mixed = normalizeSchemaChoices(schema, [Area.GenerativeRuleRecognition, Area.Addition, area], 'generator');
            expect(mixed[0]!.alternatives).toHaveLength(0);
        }
    });
});
