import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isSolidPlaneSectionProblem, proveSection} from '../../../types/problem-guards/solid-plane-section.ts';
import type {SectionSolid} from '../../../types/problems.ts';
import {SolidPlaneSectionsGenerator} from './generator.ts';

const generator = new SolidPlaneSectionsGenerator();
const draw = (solid: SectionSolid, seed: string | number) => {
    setSeed(seed);
    return generator.generate({solid}).data;
};

describe('one exact plane section of a rectangular solid', () => {
    it.each(['rectangular-prism', 'rectangular-pyramid'] as const)('covers all three orientations of a %s', solid => {
        const results = new Map<string, Set<string>>();
        for (let seed = 0; seed < 100; seed++) {
            const data = draw(solid, `${solid}-${seed}`);
            expect(isSolidPlaneSectionProblem(data)).toBe(true);
            expect(data.section.boundary).toHaveLength(data.section.crossings.length);
            expect(new Set(data.section.boundary).size).toBe(data.section.crossings.length);
            expect(data.section.crossings.every(({parameter}) =>
                parameter.numerator > 0 && parameter.numerator < parameter.denominator)).toBe(true);
            const outcomes = results.get(data.orientation) ?? new Set<string>();
            outcomes.add(data.section.shape);
            results.set(data.orientation, outcomes);
        }
        expect(results.get('horizontal')).toEqual(new Set(['rectangle']));
        expect(results.get('vertical')).toEqual(new Set([solid === 'rectangular-prism' ? 'rectangle' : 'trapezoid']));
        expect(results.get('slanted')).toEqual(new Set(['triangle']));
        expect(draw(solid, 'same seed')).toEqual(draw(solid, 'same seed'));
    });

    it('rejects a plane through a vertex and incorrect proof or sheet evidence', () => {
        const data = draw('rectangular-pyramid', 'tamper');
        const base = {normal: {x: {numerator: 0, denominator: 1}, y: {numerator: 0, denominator: 1}, z: {numerator: 1, denominator: 1}},
            constant: {numerator: 0, denominator: 1}};
        expect(proveSection(data.geometry, base)).toBeUndefined();
        const crossing = {...data.section.crossings[0]!, parameter: {numerator: 0, denominator: 1}};
        expect(isSolidPlaneSectionProblem({...data, section: {...data.section, crossings: [crossing, ...data.section.crossings.slice(1)]}})).toBe(false);
        const invisibleSheet = [...data.sheet];
        invisibleSheet[0] = data.sheet[2];
        expect(isSolidPlaneSectionProblem({...data, sheet: invisibleSheet})).toBe(false);
    });

    it('rejects missing and out-of-scope solids', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({solid: 'cylinder'} as never)).toThrow(GeneratorValidationError);
    });
});
