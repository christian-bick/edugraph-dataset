import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneMeasurementPoint, PlaneMeasurementPointId} from '../../../types/plane-measurement-scene.ts';
import type {PlaneMeasurementSceneProblem} from '../../../types/problems.ts';
import {PlaneMeasurementScenesGeneratorSchema, type PlaneMeasurementScenesGeneratorConfig} from './spec.ts';

const generatorId = 'plane-measurement-scenes';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));
const pick = <T>(values: readonly T[]): T => values[integer(0, values.length - 1)]!;
const point = (id: PlaneMeasurementPointId, x: number, y: number): PlaneMeasurementPoint => ({id, x, y});

/** Base length, apex abscissa and height for acute, right and obtuse integer-sided triangles. */
const triangles = [[3, 0, 4], [6, 3, 4], [14, 5, 12], [4, -5, 12], [8, 4, 3], [8, 0, 15], [12, 12, 5]] as const;
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

export class PlaneMeasurementScenesGenerator implements ProblemGenerator<PlaneMeasurementSceneProblem, PlaneMeasurementScenesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = PlaneMeasurementScenesGeneratorSchema;

    generate(config: PlaneMeasurementScenesGeneratorConfig): ProblemStub<PlaneMeasurementSceneProblem> {
        validateConfigFields(generatorId, config, ['scene']);
        const scene = config.scene;
        if (!scene || (scene.goal !== 'region' && scene.goal !== 'boundary')) {
            throw new GeneratorValidationError(generatorId, 'Expected a plane figure and one target measurement.');
        }
        const baseData = {kind: 'plane-measurement-scene', lengthUnit: 'cm', goal: scene.goal} as const;
        if (scene.figure === 'rectangle') {
            const width = integer(5, 15);
            const height = integer(2, width - 1);
            const vertices = [point('A', 0, 0), point('B', width, 0), point('C', width, height), point('D', 0, height)] as const;
            return {data: {...baseData, geometry: {figure: 'rectangle', vertices, width, height},
                measures: {region: width * height, boundary: 2 * (width + height)}}};
        }
        if (scene.figure === 'triangle') {
            const [base, offset, height] = pick(triangles);
            const scale = integer(1, 3);
            const width = scale * base;
            const x = scale * (random() < 0.5 ? offset : base - offset);
            const altitude = scale * height;
            const vertices = [point('A', 0, 0), point('B', width, 0), point('C', x, altitude)] as const;
            const sides = [width, Math.sqrt((width - x) ** 2 + altitude ** 2), Math.sqrt(x ** 2 + altitude ** 2)] as const;
            return {data: {...baseData, geometry: {figure: 'triangle', vertices, sides, altitude},
                measures: {region: width * altitude / 2, boundary: sides[0] + sides[1] + sides[2]}}};
        }
        if (scene.figure === 'circle') {
            const radius = integer(2, 14);
            const [dx, dy] = pick(directions);
            return {data: {...baseData, geometry: {figure: 'circle', center: point('O', 0, 0),
                pointOnCircle: point('R', dx * radius, dy * radius), radius}, measures: {region: radius ** 2, boundary: 2 * radius}}};
        }
        throw new GeneratorValidationError(generatorId, 'Expected a rectangle, triangle or circle.');
    }
}
