import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isAngleEquationConfigurationProblem} from '../../../types/problem-guards/angle-equation-configuration.ts';
import type {AngleEquationRelation} from '../../../types/problems.ts';
import {AngleEquationConfigurationsGenerator} from './generator.ts';

const generator = new AngleEquationConfigurationsGenerator();
const profiles = ['supplementary', 'complementary', 'vertical', 'adjacent'] as const;
const draw = (profile: AngleEquationRelation, seed: string | number) => {
    setSeed(seed);
    return generator.generate({profile}).data;
};

describe('angle equation configuration', () => {
    it.each(profiles)('emits exact, deterministic %s geometry and algebra', profile => {
        const examples = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            const data = draw(profile, `angle-${profile}-${seed}`);
            expect(isAngleEquationConfigurationProblem(data)).toBe(true);
            expect(data.profile).toBe(profile);
            expect(data.substitution.finalValue.numerator).toBe(data.angles[data.target].degrees);
            expect(data.solution.numerator).not.toBe(data.angles[data.target].degrees);
            examples.add(JSON.stringify([data.rays, data.solution]));
        }
        expect(examples.size).toBeGreaterThanOrEqual(8);
        expect(draw(profile, 'repeat')).toEqual(draw(profile, 'repeat'));
    });

    it('rejects altered rays or an altered model even if the remaining proof is unchanged', () => {
        const data = draw('complementary', 'proof');
        expect(isAngleEquationConfigurationProblem({...data, rays: {...data.rays, B: data.rays.B + 1}})).toBe(false);
        expect(isAngleEquationConfigurationProblem({...data, equation: data.steps[0].equation})).toBe(false);
    });

    it('verifies the particular angle substitution even when opposite angles have the same outcome', () => {
        const data = draw('vertical', 'opposite');
        expect(isAngleEquationConfigurationProblem({...data, target: 1 - data.target})).toBe(false);
        const [first, second, third] = data.steps;
        const incorrect = {...second, amount: {numerator: 999, denominator: 1}};
        expect(isAngleEquationConfigurationProblem({...data, steps: [first, incorrect, third]})).toBe(false);
        expect(isAngleEquationConfigurationProblem({...data, solution: {numerator: 999, denominator: 1}})).toBe(false);
    });

    it('rejects absent and unsupported generator profiles', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({profile: 'no profile'} as never)).toThrow(GeneratorValidationError);
    });
});
