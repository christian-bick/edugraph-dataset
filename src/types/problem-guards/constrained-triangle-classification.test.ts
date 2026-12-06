import {expect, it} from 'vitest';
import {angleTriple, sideTriple, ssaCase} from '../../generators/geometry/triangle-determination-geometry/triangle-classification.ts';
import type {ConstrainedTriangleClassificationProblem} from '../problems.ts';
import {isConstrainedTriangleClassificationProblem} from './constrained-triangle-classification.ts';

const problem = (criterion: ConstrainedTriangleClassificationProblem['criterion'],
    cases: ConstrainedTriangleClassificationProblem['cases']): ConstrainedTriangleClassificationProblem =>
    ({kind: 'constrained-figure', profile: 'triangle-classification', criterion, cases});

it('requires a feasible right witness and an infeasible SSS case in the same instance', () => {
    const flat = sideTriple([3, 4, 7]), right = sideTriple([3, 4, 5]);
    expect(isConstrainedTriangleClassificationProblem(problem('sss', [flat, right]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('sss', [flat]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('sss', [flat, sideTriple([4, 4, 4])]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('sss', [{...flat, solutionCount: 1}, right]))).toBe(false);
});

it('requires consistent angles and genuinely different lengths for the two AAA witnesses', () => {
    expect(isConstrainedTriangleClassificationProblem(problem('aaa', [angleTriple([60, 60, 60], [5, 10])]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('aaa', [angleTriple([60, 60, 60], [5, 5])]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('aaa', [angleTriple([70, 60, 50], [5, 10])]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('aaa', [angleTriple([60, 50, 60], [5, 10])]))).toBe(false);
});

it('allows varied unique triangle givens and rejects degenerate or inconsistent measurements', () => {
    const sas = {kind: 'sas', ab: 5, ac: 7, angleA: 110, solutionCount: 1} as const;
    const asa = {kind: 'asa', bc: 8, angleB: 45, angleC: 70, solutionCount: 1} as const;
    const aas = {kind: 'aas', ab: 5, angleB: 35, angleC: 65, angleA: 80, solutionCount: 1} as const;
    expect(isConstrainedTriangleClassificationProblem(problem('sas', [sas]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('asa', [asa]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('aas', [aas]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('sas', [{...sas, ac: 0}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('sas', [{...sas, angleA: 180}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('asa', [{...asa, angleB: 110}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('aas', [{...aas, angleA: 90}]))).toBe(false);
});

it('rejects mismatched classification branches and nonpositive SSA ray candidates', () => {
    const ssa = ssaCase(10, 10);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [ssa]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, intersections: ['near', 'far'], solutionCount: 2}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, excludedPoint: 'behind-ray'}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, altitude: 0}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('asa', [ssa]))).toBe(false);
});
