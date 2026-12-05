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

it('rejects mismatched classification branches and nonpositive SSA ray candidates', () => {
    const ssa = ssaCase(10, 10);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [ssa]))).toBe(true);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, intersections: ['near', 'far'], solutionCount: 2}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, excludedPoint: 'behind-ray'}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('ssa', [{...ssa, altitude: 0}]))).toBe(false);
    expect(isConstrainedTriangleClassificationProblem(problem('asa', [ssa]))).toBe(false);
});
