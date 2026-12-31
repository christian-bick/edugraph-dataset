import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {exactSolidMeasures} from '../../../types/problem-guards/solid-measurement-scene.ts';
import type {SolidMeasurementSceneProblem} from '../../../types/problems.ts';
import type {SolidMeasurementGeometry} from '../../../types/solid-measurement-scene.ts';
import {SolidMeasurementScenesGeneratorSchema, type SolidMeasurementScenesGeneratorConfig} from './spec.ts';

const generatorId = 'solid-measurement-scenes';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));

/** Base run, vertical height and slant height for a central right section. */
const slantTriples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [7, 24, 25], [8, 15, 17],
    [9, 12, 15], [12, 5, 13], [12, 9, 15], [15, 8, 17], [20, 15, 25]] as const;

function exactSlant(doubleRun: boolean) {
    const [run, height, slantHeight] = slantTriples[integer(0, slantTriples.length - 1)]!;
    const scale = integer(1, Math.min(3, Math.floor(40 / Math.max(doubleRun ? 2 * run : run, slantHeight))));
    return {radius: run * scale, height: height * scale, slantHeight: slantHeight * scale};
}

function drawGeometry(figure: SolidMeasurementGeometry['figure']): SolidMeasurementGeometry {
    switch (figure) {
        case 'rectangular-prism': return {figure, width: integer(3, 12), depth: integer(2, 10), height: integer(3, 15)};
        case 'square-pyramid': {
            const {radius: halfSide, height, slantHeight} = exactSlant(true);
            return {figure, side: 2 * halfSide, height, slantHeight};
        }
        case 'cylinder': return {figure, radius: integer(2, 9), height: integer(4, 16)};
        case 'cone': return {figure, ...exactSlant(false)};
        case 'sphere': return {figure, radius: integer(2, 25)};
        default: throw new GeneratorValidationError(generatorId, 'Expected one supported solid figure.');
    }
}

export class SolidMeasurementScenesGenerator implements ProblemGenerator<SolidMeasurementSceneProblem, SolidMeasurementScenesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = SolidMeasurementScenesGeneratorSchema;

    generate(config: SolidMeasurementScenesGeneratorConfig): ProblemStub<SolidMeasurementSceneProblem> {
        validateConfigFields(generatorId, config, ['scene']);
        const scene = config.scene;
        if (!scene || (scene.goal !== 'surface' && scene.goal !== 'interior')) {
            throw new GeneratorValidationError(generatorId, 'Expected a solid figure and a target measurement.');
        }
        const geometry = drawGeometry(scene.figure);
        return {data: {kind: 'solid-measurement-scene', geometry, goal: scene.goal,
            lengthUnit: 'cm', measures: exactSolidMeasures(geometry)}};
    }
}
