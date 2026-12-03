import { describe, it, expect } from 'vitest';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
    clearTypeParserCaches,
    getGeneratorProblemType,
    getProblemTypeMembershipHash,
    getProblemTypeMembershipHashFromPath,
    getViewToProblemTypeMap,
    isProblemTypeCompatible,
    matchedProblemTypesSource,
    parseGeneratorProblemType,
    PROBLEM_TYPES_PATH
} from './type-parser.ts';
import {createWorkCounters} from './work-counters.ts';

describe('type-parser', () => {
    it('extracts output contracts independently of generator behavior', () => {
        expect(parseGeneratorProblemType('class Demo implements ProblemGenerator<FirstProblem> {}'))
            .toBe('FirstProblem');
        expect(parseGeneratorProblemType('class Demo implements ProblemGenerator<SecondProblem, Config> {}'))
            .toBe('SecondProblem');
        expect(parseGeneratorProblemType('class Demo {}')).toBeNull();
    });
    it('successfully extracts view to problem type mapping', () => {
        const map = getViewToProblemTypeMap();
        expect(map['operations-vertical']).toBe('ArithmeticProblem');
        expect(map['place-value-compose-teen']).toBe('PlaceValueTeenProblem');
        expect(map['shape-naming']).toBe('ShapeNamingProblem');
        expect(map['shape-position']).toBe('ShapePositionProblem');
    });

    it('successfully extracts generator problem type', () => {
        const type = getGeneratorProblemType('place-value-teen');
        expect(type).toBe('PlaceValueTeenProblem');
    });

    it('returns null for non-existent generator', () => {
        const type = getGeneratorProblemType('non-existent');
        expect(type).toBeNull();
    });

    it('accepts a precise generator payload through a named view union', () => {
        expect(isProblemTypeCompatible('ArithmeticProblem', 'ArithmeticProblem')).toBe(true);
        expect(isProblemTypeCompatible('ArithmeticPairProblem', 'ArithmeticProblem')).toBe(true);
        expect(isProblemTypeCompatible('ArithmeticTripleProblem', 'ArithmeticProblem')).toBe(true);
        expect(isProblemTypeCompatible('ArithmeticTripleProblem', 'ArithmeticPairProblem')).toBe(false);
    });

    it('rejects narrowing a generator union to one member', () => {
        expect(isProblemTypeCompatible(
            'WritingProblem',
            'LegacyWritingProblem'
        )).toBe(false);
        expect(isProblemTypeCompatible(
            'WritingProblem',
            'MultiDigitWritingProblem'
        )).toBe(false);
        expect(isProblemTypeCompatible(
            'WritingProblem',
            'ArithmeticPairProblem'
        )).toBe(false);
    });

    it('accepts complete subsets through nested unions and explicit aliases', () => {
        expect(isProblemTypeCompatible('FractionScalingProblem', 'FractionLineProblem')).toBe(true);
        expect(isProblemTypeCompatible('TenthsToHundredthsProblem', 'FractionLineProblem')).toBe(true);
        expect(isProblemTypeCompatible('FractionLineProblem', 'FractionScalingProblem')).toBe(false);
        expect(isProblemTypeCompatible('EqualGroupsCollectionProblem', 'EqualGroupsProblem')).toBe(true);
        expect(isProblemTypeCompatible('UnknownProblem', 'UnknownProblem')).toBe(false);
    });

    it('reads each type source once across repeated lookups', () => {
        clearTypeParserCaches();
        const counters = createWorkCounters();

        getViewToProblemTypeMap(counters);
        isProblemTypeCompatible('ArithmeticPairProblem', 'ArithmeticProblem', counters);
        getGeneratorProblemType('place-value-teen', counters);
        getGeneratorProblemType('counting-basic', counters);

        expect(counters.get('type.problems_file_reads')).toBe(1);
        expect(counters.get('type.generator_discoveries')).toBe(1);
        expect(counters.get('type.generator_file_reads')).toBeGreaterThan(1);
        expect(counters.get('type.compatibility_checks')).toBe(1);
    });

    it('exposes the problem-type bytes matching parsed until the caches clear', () => {
        const path = fileURLToPath(new URL(`../../${PROBLEM_TYPES_PATH}`, import.meta.url));
        clearTypeParserCaches();
        expect(matchedProblemTypesSource(path)).toBeUndefined();
        getViewToProblemTypeMap();
        const bytes = matchedProblemTypesSource(path);
        expect(bytes).toBeInstanceOf(Buffer);
        expect(getProblemTypeMembershipHash(bytes!.toString('utf8'))).toBe(getProblemTypeMembershipHashFromPath(path));
        expect(matchedProblemTypesSource(resolve(path, '..', 'other.ts'))).toBeUndefined();
        clearTypeParserCaches();
        expect(matchedProblemTypesSource(path)).toBeUndefined();
    });

    it('hashes fresh semantic membership independently of comments, declaration order, and payload structure', async () => {
        const parent = fileURLToPath(new URL('../../temp', import.meta.url));
        mkdirSync(parent, {recursive: true});
        const root = mkdtempSync(resolve(parent, 'problem-type-membership-'));
        const path = resolve(root, 'problems.ts');
        const hash = () => getProblemTypeMembershipHashFromPath(path);
        const initial = `
            interface FirstProblem {value: number}
            interface SecondProblem {}
            interface ThirdProblem {}
            type CombinedProblem = FirstProblem | SecondProblem;
            type AcceptedProblem = CombinedProblem;
            interface ViewTypeMap {'example': AcceptedProblem; 'other': FirstProblem}
        `;
        try {
            expect(hash()).toBeNull();
            writeFileSync(path, initial);
            const baseline = hash();
            expect(baseline).toMatch(/^[a-f0-9]{64}$/);
            writeFileSync(path, `
                // Reorder the declaration and union without changing membership.
                interface ViewTypeMap {'other': FirstProblem; 'example': AcceptedProblem}
                type AcceptedProblem = CombinedProblem;
                type CombinedProblem = SecondProblem | FirstProblem;
                interface ThirdProblem {}
                interface SecondProblem {}
                interface FirstProblem {value: string; extra: number}
            `);
            expect(hash()).toBe(baseline);
            writeFileSync(path, initial.replace('FirstProblem | SecondProblem', 'FirstProblem | SecondProblem | ThirdProblem'));
            expect(hash()).not.toBe(baseline);
            writeFileSync(path, initial.replace("'other': FirstProblem", "'other': SecondProblem"));
            expect(hash()).not.toBe(baseline);
            writeFileSync(path, initial.replace('= CombinedProblem', '= '));
            expect(hash).toThrow('Cannot parse problem types');
        } finally {
            if (!root.startsWith(`${parent}${sep}`)) throw new Error('Unexpected type fixture path');
            await rm(root, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
        }
    });
});
