import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PolygonAreaDissectionProblem} from '../../../types/problems.ts';
import {buildPolygonAreaDissectionProblem} from '../polygon-area-helpers.ts';
import {makePolygonAreaSamplerBlueprint, type PolygonAreaSamplerFamily, type PolygonAreaSamplerScale, type TriangleDissectionFrame} from '../polygon-area-sampler-helpers.ts';
import {PolygonAreaDissectionGeneratorSchema, type PolygonAreaDissectionGeneratorConfig} from './spec.ts';

const generatorId = 'polygon-area-dissection';
const families = ['right-triangle', 'acute-triangle', 'obtuse-triangle', 'parallelogram', 'rhombus', 'trapezoid', 'kite', 'polygon', 'triangle-pieces'];
const contexts = ['floor-region', 'garden-bed', 'fabric-panel'] as const;
const variants = ['convex', 'star', 'nonstar'] as const;
const integer = (maximum: number): number => Math.floor(random() * maximum);
const triangleFrames = [
    {left: 2, right: 4, height: 4}, {left: 4, right: 2, height: 2},
    {left: 3, right: 5, height: 5}, {left: 5, right: 4, height: 2},
    {left: 4, right: 6, height: 5}, {left: 5, right: 6, height: 3}
] as const satisfies readonly TriangleDissectionFrame[];

export class PolygonAreaDissectionGenerator implements ProblemGenerator<PolygonAreaDissectionProblem, PolygonAreaDissectionGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = PolygonAreaDissectionGeneratorSchema;

    generate(config: PolygonAreaDissectionGeneratorConfig): ProblemStub<PolygonAreaDissectionProblem> {
        validateConfigFields(generatorId, config, ['family']);
        if (!config.family || !families.includes(config.family)) {
            throw new GeneratorValidationError(generatorId, 'Choose a complete admitted source shape and dissection construction.');
        }
        const scale = integer(4) as PolygonAreaSamplerScale;
        let family: PolygonAreaSamplerFamily;
        let triangleFrame: TriangleDissectionFrame | undefined;
        if (config.family === 'triangle-pieces') {
            triangleFrame = triangleFrames[integer(triangleFrames.length)]!;
            family = triangleFrame.height ** 2 > triangleFrame.left * triangleFrame.right ? 'acute-triangle' : 'obtuse-triangle';
        } else {
            family = config.family;
        }
        // A different story noun must not disguise identical geometry and measurements
        // from the canonical train/validation content deduplicator.
        const blueprint = makePolygonAreaSamplerBlueprint(family, scale, contexts[scale % contexts.length]!,
            family === 'polygon' ? variants[integer(variants.length)]! : 'convex', triangleFrame);
        return {data: buildPolygonAreaDissectionProblem(blueprint)};
    }
}

export default new PolygonAreaDissectionGenerator();
