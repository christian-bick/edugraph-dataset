import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {factInversionProfiles} from './fact-inversion-profile.ts';
import {IntegerAddSubtractStrategiesGenerator} from './generator.ts';

const generator = new IntegerAddSubtractStrategiesGenerator();

describe('known addition facts for inverse subtraction', () => {
    it('partitions facts by the exact range and widths of the two supplied equations', () => {
        const seen = new Set<string>();
        for (const profile of factInversionProfiles) {
            expect(profile.labels).toContain(Area.Equation);
            const {range} = profile.value;
            for (const data of profile.cases) {
                const {leftOperand, rightOperand, answer, knownAdditionFact} = data;
                expect(knownAdditionFact).toEqual({firstAddend: rightOperand, secondAddend: answer, sum: leftOperand});
                expect(rightOperand + answer).toBe(leftOperand);
                expect(hasCanonicalRangeWitness([leftOperand, rightOperand, answer], range)).toBe(true);
                expect(profile.labels.slice(range.min === 0 ? 3 : 4)).toEqual(operandWidthLabels([leftOperand, rightOperand], [rightOperand, answer]));
                const key = `${leftOperand}:${rightOperand}`;
                expect(seen.has(key)).toBe(false);
                seen.add(key);
            }
            const sample = generateWithLabels(generator, [...profile.labels]);
            expect(profile.cases).toContainEqual(sample!.data);
        }
        expect(seen.size).toBe(90);
    });

    it('keeps the existing strategy as the default and supplies a fact only for the Equation request', () => {
        const base = [Area.SubtractionThinkAddition, Scope.NumbersSmaller20];
        for (let seed = 0; seed < 16; seed++) {
            setSeed(seed);
            const legacy = generateWithLabels(generator, base)!;
            expect(legacy.labels).not.toContain(Area.Equation);
            expect(legacy.data).not.toHaveProperty('knownAdditionFact');
        }
        const fact = extractConfig(generator.schema, [...base, Area.Equation]);
        expect(fact.config.profile!.strategy).toBe('subtraction-known-addition-fact');
        const draw = generator.generate(fact.config);
        expect(draw.data).toHaveProperty('knownAdditionFact');
        setSeed(12);
        const replay = generator.generate(fact.config);
        setSeed(12);
        expect(generator.generate(fact.config)).toEqual(replay);
        const profile = fact.config.profile!;
        expect(() => generator.generate({profile: {...profile, range: {...profile.range, maximumAbove: 0}}})).toThrow('reviewed range and width profile');
    });
});
