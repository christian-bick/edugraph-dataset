import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {IntegerPlanePoint, PlaneLine} from '../../../types/equations-and-slope.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {GraphedHalfPlane, PlaneInequality} from '../../../types/planar-inequality-problems.ts';
import {halfPlaneContains} from '../../../types/problem-guards/planar-inequality.ts';
import type {PlanarInequalityProblem} from '../../../types/problems.ts';
import {vertices, windowEdges} from './geometry.ts';
import {PlanarLinearInequalitiesGeneratorSchema, type PlanarLinearInequalitiesGeneratorConfig as Config} from './spec.ts';

const id = 'planar-linear-inequalities';
const extent = 7;
const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const normals = [{a: 1, b: 0}, {a: 0, b: 1}, {a: 1, b: 1}, {a: -1, b: 1}, {a: 2, b: 1}, {a: 1, b: -2}];
type Drawn = {lines: readonly [PlaneInequality, ...PlaneInequality[]]; region: PlanarInequalityProblem['region']};

function inequality(a: number, b: number, c: number, lower: boolean): PlaneInequality {
    return {a, b, c, relation: lower ? choose(['>', '≥'] as const) : choose(['<', '≤'] as const)};
}
const evaluate = ({a, b}: Pick<PlaneLine, 'a' | 'b'>, point: IntegerPlanePoint) => a * point.x + b * point.y;

function draw(profile: 'single' | 'system'): Drawn {
    const x = choose([-2, -1, 0, 1, 2]);
    const y = choose([-2, -1, 0, 1, 2]);
    const witness = {x, y};
    const {a, b} = choose(normals);
    const center = evaluate({a, b}, witness);
    const gap = choose([1, 2, 3]);
    const direction = {x: b === 0 ? 0 : -b, y: a};
    if (profile === 'single') {
        const lower = choose([true, false]);
        return {lines: [inequality(a, b, center + (lower ? -gap : gap), lower)],
            region: {kind: 'unbounded', witness, direction}};
    }
    switch (choose(['wedge', 'strip', 'empty', 'triangle'] as const)) {
        case 'wedge':
            return {lines: [inequality(1, 0, x - 1, true), inequality(-1, 2, -x + 2 * y + gap, false)],
                region: {kind: 'unbounded', witness, direction: {x: 1, y: 0}}};
        case 'strip':
            return {lines: [inequality(a, b, center - gap, true), inequality(a, b, center + gap, false)],
                region: {kind: 'unbounded', witness, direction}};
        case 'empty':
            return {lines: [inequality(a, b, center + gap, true), inequality(a, b, center - gap, false)],
                region: {kind: 'empty'}};
        case 'triangle':
            return {lines: [inequality(1, 0, x - 1, true), inequality(0, 1, y - 1, true),
                inequality(1, 1, x + y + gap, false)], region: {kind: 'bounded', witness}};
    }
}

function graph(line: PlaneInequality, frame: readonly PlaneInequality[]): GraphedHalfPlane {
    const endpoints = vertices([...frame, {...line, relation: '≥'}, {...line, relation: '≤'}]);
    if (endpoints.length !== 2) throw new GeneratorValidationError(id, 'A boundary must cross the viewing window.');
    // Choose an interior test point away from the boundary, starting at the origin.
    const coordinates = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6];
    for (const x of coordinates) for (const y of coordinates) {
        const testPoint = {x, y};
        const testValue = evaluate(line, testPoint);
        const lower = line.relation === '>' || line.relation === '≥';
        if (lower ? testValue > line.c : testValue < line.c) {
            return {...line, endpoints: [endpoints[0]!, endpoints[1]!], testPoint, testValue};
        }
    }
    throw new GeneratorValidationError(id, 'A visible interior test point is required.');
}

export class PlanarLinearInequalitiesGenerator implements ProblemGenerator<PlanarInequalityProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PlanarLinearInequalitiesGeneratorSchema;

    generate(config: Config): ProblemStub<PlanarInequalityProblem> {
        validateConfigFields(id, config, ['profile']);
        if (config.profile !== 'single' && config.profile !== 'system') throw new GeneratorValidationError(id, 'Unknown inequality profile.');
        const {lines, region} = draw(config.profile);
        const frame = windowEdges(extent);
        const [first, ...others] = lines;
        const corners = vertices(lines).map(point => ({point, included: lines.every(line => halfPlaneContains(line, point, false))}));
        return {data: {kind: id, extent, constraints: [graph(first, frame), ...others.map(line => graph(line, frame))],
            polygon: vertices([...lines, ...frame]), corners, region}};
    }
}
