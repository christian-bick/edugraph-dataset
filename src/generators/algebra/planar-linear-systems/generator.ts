import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PlaneLine, PlaneLineGeometry, PlanePoint, PlaneSystemElimination, PlaneSystemSolution,
    PlaneSystemSubstitution} from '../../../types/equations-and-slope.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {addAffineScalars, multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import {planarTrialAt} from '../../../types/problem-guards/planar-linear-system.ts';
import type {PlanarLinearSystemProblem, SignedRational} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {PlanarLinearSystemsGeneratorSchema, type PlanarLinearSystemsGeneratorConfig as Config} from './spec.ts';

const id = 'planar-linear-systems';
const extent = 5;
const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const exact = (numerator: number, denominator = 1): SignedRational =>
    makeSignedRational(numerator * Math.sign(denominator), Math.abs(denominator));
const amount = ({numerator, denominator}: SignedRational) => numerator / denominator;
const approximate = (number: SignedRational) => (Math.round(amount(number) * 10) / 10).toFixed(1);
const qpoint = (x: number, y: number): PlanePoint => ({x: exact(x), y: exact(y)});
const signedCoefficients = [-3, -2, -1, 1, 2, 3];
const modelCoefficients = [1, 2, 3, 4].flatMap(a => [1, 2, 3].map(b => ({a, b})));

function drawAlgebraicLines(profile: 'model' | 'substitution' | 'elimination'): readonly [PlaneLine, PlaneLine] {
    // Keep distinct parallel and coincident cases while emphasizing actual solution of two unknowns.
    const outcome = choose(['one', 'one', 'one', 'none', 'all-on-line'] as const);
    const coordinates = profile === 'model' ? [1, 2, 3, 4] : [-2, -1, 0, 1, 2];
    const x = choose(coordinates);
    const y = choose(coordinates);
    const throughPoint = ({a, b}: Pick<PlaneLine, 'a' | 'b'>): PlaneLine => ({a, b, c: a * x + b * y});
    const first = throughPoint(profile === 'model' ? choose(modelCoefficients) : profile === 'substitution'
        ? {a: choose(signedCoefficients), b: 1} : {a: choose([-3, -1, 1, 3]), b: 2});

    if (outcome !== 'one') {
        const scale = choose([2, 3]);
        const offset = outcome === 'none' ? first.b * choose([-1, 1]) : 0;
        return [first, {a: scale * first.a, b: scale * first.b, c: scale * (first.c + offset)}];
    }
    if (profile === 'model') {
        const other = choose(modelCoefficients.filter(({a, b}) => a * first.b !== first.a * b));
        return [first, throughPoint(other)];
    }
    if (profile === 'substitution') {
        const b = choose([2, 3]);
        const a = choose(signedCoefficients.filter(candidate => candidate !== first.a * b));
        return [first, throughPoint({a, b})];
    }
    return [first, throughPoint({a: choose([-4, -2, 2, 4]), b: 3})];
}

function drawLines(profile: NonNullable<Config['profile']>): readonly [PlaneLine, PlaneLine] {
    if (profile === 'estimate') {
        const a = choose([-2, -1]);
        const gap = choose([2, 3]);
        const c = choose([-1, 0, 1]);
        const difference = choose(gap === 2 ? [-3, -1, 1, 3] : [-2, -1, 1, 2]);
        return [{a, b: 1, c}, {a: a + gap, b: 1, c: c + difference}];
    }
    if (profile === 'model' || profile === 'substitution' || profile === 'elimination') return drawAlgebraicLines(profile);
    const caseKind = choose(['one', 'none', 'all-on-line'] as const);
    const a = choose([-2, -1, 1, 2]);
    const c = choose([-2, -1, 0, 1, 2]);
    const first = {a, b: 1, c};
    if (caseKind === 'none' || caseKind === 'all-on-line') {
        const scale = choose([1, 2]);
        return [first, {a: a * scale, b: scale, c: c * scale + (caseKind === 'none' ? choose([-1, 1]) * scale : 0)}];
    }
    if (choose([false, true])) {
        const x = choose([-1, 0, 1]);
        return [first, {a: 1, b: 0, c: x}];
    }
    return [first, {a: -a, b: 1, c: choose([-2, -1, 0, 1, 2])}];
}

function geometry(line: PlaneLine): PlaneLineGeometry {
    const {a, b, c} = line;
    if (b === 0) {
        const x = c / a;
        return {endpoints: [qpoint(x, -extent), qpoint(x, extent)], definingPoints: [{x, y: 0}, {x, y: 1}]};
    }
    const slope = exact(a, b);
    const anchor = Array.from({length: slope.denominator}, (_, x) => x).find(x => (c - a * x) % b === 0);
    if (anchor === undefined) throw new GeneratorValidationError(id, 'The line does not have a defining lattice point.');
    const anchorY = (c - a * anchor) / b;
    const definingPoints = [{x: anchor, y: anchorY},
        {x: anchor + slope.denominator, y: anchorY - slope.numerator}] as const;
    const onVertical = [-extent, extent].map(x => ({x: exact(x), y: exact(c - a * x, b)})).filter(({y}) => Math.abs(amount(y)) <= extent);
    const onHorizontal = a === 0 ? [] : [-extent, extent].map(y => ({x: exact(c - b * y, a), y: exact(y)})).filter(({x}) => Math.abs(amount(x)) <= extent);
    const endpoints = [...new Map([...onVertical, ...onHorizontal].map(point =>
        [`${point.x.numerator}/${point.x.denominator}:${point.y.numerator}/${point.y.denominator}`, point] as const)).values()];
    if (endpoints.length !== 2) throw new GeneratorValidationError(id, 'The line does not cross the bounded graph frame twice.');
    return {endpoints: [endpoints[0]!, endpoints[1]!], definingPoints};
}

function solution(first: PlaneLine, second: PlaneLine): PlaneSystemSolution {
    const determinant = first.a * second.b - second.a * first.b;
    if (determinant === 0) {
        return {kind: first.a * second.c === second.a * first.c && first.b * second.c === second.b * first.c ? 'all-on-line' : 'none'};
    }
    const point = {
        x: exact(first.c * second.b - second.c * first.b, determinant),
        y: exact(first.a * second.c - second.a * first.c, determinant)
    };
    return {kind: 'one', point, approximation: {x: approximate(point.x), y: approximate(point.y)}};
}

function elimination(first: PlaneLine, second: PlaneLine): PlaneSystemElimination {
    const cancelY = first.b !== 0 && second.b !== 0;
    const leftMultiplier = cancelY ? second.b : second.a;
    const rightMultiplier = cancelY ? -first.b : -first.a;
    return {leftMultiplier, rightMultiplier, remainder: {
        a: leftMultiplier * first.a + rightMultiplier * second.a,
        b: leftMultiplier * first.b + rightMultiplier * second.b,
        c: leftMultiplier * first.c + rightMultiplier * second.c
    }};
}

function substitution(first: PlaneLine, second: PlaneLine): PlaneSystemSubstitution {
    if (first.b !== 1) throw new GeneratorValidationError(id, 'Substitution requires a unit coefficient to isolate y.');
    return {eliminated: 'y', expression: first, substituted: {
        a: second.a - second.b * first.a, b: 0, c: second.c - second.b * first.c
    }};
}

function drawTrialStudy(profile: 'trials' | 'method-comparison') {
    const anchorX = choose([-1, 0, 1]);
    const anchorY = choose([-2, -1, 0, 1, 2]);
    const a = choose([-2, -1, 1, 2]);
    const secondB = choose([1, 2, 3]);
    // Keep an integer defining point even when the comparison offset makes the intersection fractional.
    const difference = choose(secondB === 2 ? [-3, 3] : secondB === 3 ? [-2, 2] : [-3, -2, 2, 3]);
    const secondA = secondB * a + difference;
    const shift = profile === 'method-comparison' ? choose([-1, 0, 0, 1]) : 0;
    const first = {a, b: 1, c: a * anchorX + anchorY};
    const second = {a: secondA, b: secondB, c: secondA * anchorX + secondB * anchorY + shift};
    const length = profile === 'trials' ? 5 : 3;
    const start = anchorX - choose(profile === 'trials' ? [1, 2, 3] : [0, 1, 2]);
    const rows = Array.from({length}, (_, index) => planarTrialAt(first, second, start + index));
    return {lines: [first, second] as const, trialStudy: {rows, graphStep: 1 as const}};
}

export class PlanarLinearSystemsGenerator implements ProblemGenerator<PlanarLinearSystemProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PlanarLinearSystemsGeneratorSchema;

    generate(config: Config): ProblemStub<PlanarLinearSystemProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (profile !== 'correspondence' && profile !== 'substitution' && profile !== 'elimination'
            && profile !== 'estimate' && profile !== 'inspection' && profile !== 'model'
            && profile !== 'trials' && profile !== 'method-comparison') {
            throw new GeneratorValidationError(id, 'Unknown planar system profile.');
        }
        const study = profile === 'trials' || profile === 'method-comparison' ? drawTrialStudy(profile) : null;
        const [first, second] = study?.lines ?? drawLines(profile);
        const answer = solution(first, second);
        const firstGeometry = geometry(first);
        const firstPoint = firstGeometry.definingPoints[0];
        const point = answer.kind === 'one' ? answer.point : qpoint(firstPoint.x, firstPoint.y);
        const evaluate = ({a, b}: PlaneLine) => addAffineScalars(multiplyAffineScalars(exact(a), point.x), multiplyAffineScalars(exact(b), point.y));
        return {data: {kind: id, profile, lines: [first, second], geometry: [firstGeometry, geometry(second)],
            extent, solution: answer, witness: {point, leftValues: [evaluate(first), evaluate(second)]},
            ...(study ? {trialStudy: study.trialStudy} : {}),
            elimination: elimination(first, second), substitution: profile === 'substitution' ? substitution(first, second) : null}};
    }
}
