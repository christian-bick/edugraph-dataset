import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type PlaneModelTriangle, triangleLatticeCenter, triangleLatticeNeighbors} from '../../../types/plane-model-parts.ts';
import type {PlaneModelPartsProblem} from '../../../types/problems.ts';
import {type PlaneModelPartsGeneratorConfig, PlaneModelPartsGeneratorSchema} from './spec.ts';

const id = 'plane-model-parts';
const tileCounts = [2, 3, 6] as const;

export class PlaneModelPartsGenerator implements ProblemGenerator<PlaneModelPartsProblem, PlaneModelPartsGeneratorConfig> {
    type = 'shape' as const;
    schema = PlaneModelPartsGeneratorSchema;

    generate(config: PlaneModelPartsGeneratorConfig): ProblemStub<PlaneModelPartsProblem> {
        validateConfigFields(id, config, ['material']);
        const {material} = config;
        if (material !== 'pattern-blocks' && material !== 'digital-tiles') {
            throw new GeneratorValidationError(id, 'Expected physical pattern blocks or virtual geometric tiles.');
        }
        const start = Math.floor(random() * triangleLatticeNeighbors.length);
        const tileCount = tileCounts[Math.floor(random() * tileCounts.length)]!;
        const rim = Array.from({length: tileCount + 1}, (_, index) => triangleLatticeNeighbors[(start + index) % 6]!);
        const boundary = tileCount === 6 ? rim.slice(0, -1) : [triangleLatticeCenter, ...rim];
        const placedTiles = rim.slice(0, -1).map((point, index): PlaneModelTriangle => [triangleLatticeCenter, point, rim[index + 1]!]);
        return {data: {kind: 'plane-model-parts', material, boundary, placedTiles}};
    }
}
