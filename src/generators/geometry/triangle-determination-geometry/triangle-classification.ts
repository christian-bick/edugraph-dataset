import {random} from '../../../lib/random.ts';
import {exactSsaIntersections} from '../../../types/problem-guards/constrained-triangle-classification.ts';
import type {ConstrainedTriangleClassificationProblem, TriangleDeterminationCase, TriangleDeterminationCriterion} from '../../../types/problems.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const feasibleSides = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]] as const;
const inconsistentAngles = [[40, 50, 80], [50, 70, 80], [60, 60, 55], [25, 70, 90]] as const;
const sizes = [4, 5, 6, 7, 8, 10, 12];
const ssaRadii = [4, 5, 7, 10, 11];
const includedSidePairs = [[4, 6], [5, 7], [5, 5], [6, 9], [8, 5]] as const;
const includedAngles = [40, 60, 75, 90, 110] as const;
const knownAnglePairs = [[35, 40], [40, 60], [45, 45], [45, 70], [60, 70]] as const;

export function sideTriple(sides: readonly [number, number, number]): Extract<TriangleDeterminationCase, {kind: 'sss'}> {
    const longest = Math.max(...sides);
    const longestSideIndex = sides.indexOf(longest) as 0 | 1 | 2;
    const shorterSideSum = sides.reduce((total, side) => total + side, 0) - longest;
    return {kind: 'sss', sides, longestSideIndex, shorterSideSum, solutionCount: shorterSideSum > longest ? 1 : 0};
}

export function angleTriple(angles: readonly [number, number, number], equilateralSides: readonly [number, number] | null):
    Extract<TriangleDeterminationCase, {kind: 'aaa'}> {
    const angleSum = angles.reduce((total, angle) => total + angle, 0);
    return {kind: 'aaa', angles, angleSum, solutionCount: angleSum === 180 ? 'many' : 0, equilateralSides};
}

export function ssaCase(ac: number, bc: number): Extract<TriangleDeterminationCase, {kind: 'ssa'}> {
    return {kind: 'ssa', angleA: 30, ac, bc, ...exactSsaIntersections(ac, bc)};
}

function classificationCases(criterion: TriangleDeterminationCriterion): ConstrainedTriangleClassificationProblem['cases'] {
    switch (criterion) {
        case 'sss': {
            const [ab, ac, bc] = pick(feasibleSides);
            const fails = sideTriple([ab, ac, ab + ac + pick([0, 1, 2])]);
            const closes = sideTriple([ab, ac, bc]);
            return random() < 0.5 ? [fails, closes] : [closes, fails];
        }
        case 'aaa': {
            if (random() < 0.5) return [angleTriple(pick(inconsistentAngles), null)];
            const side = pick(sizes);
            return [angleTriple([60, 60, 60], [side, 2 * side])];
        }
        case 'sas': {
            const [ab, ac] = pick(includedSidePairs);
            return [{kind: criterion, ab, ac, angleA: pick(includedAngles), solutionCount: 1}];
        }
        case 'asa': {
            const [angleB, angleC] = pick(knownAnglePairs);
            return [{kind: criterion, bc: pick(sizes), angleB, angleC, solutionCount: 1}];
        }
        case 'aas': {
            const [angleB, angleC] = pick(knownAnglePairs);
            return [{kind: criterion, ab: pick(sizes), angleB, angleC, angleA: 180 - angleB - angleC, solutionCount: 1}];
        }
        case 'ssa': return [ssaCase(10, pick(ssaRadii))];
    }
}

export function triangleClassification(criterion: TriangleDeterminationCriterion): ConstrainedTriangleClassificationProblem {
    return {kind: 'constrained-figure', profile: 'triangle-classification', criterion, cases: classificationCases(criterion)};
}
