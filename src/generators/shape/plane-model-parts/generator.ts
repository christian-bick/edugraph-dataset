import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type PlaneModelTriangle, triangleLatticeCenter, triangleLatticeNeighbors} from '../../../types/plane-model-parts.ts';
import type {PlaneModelPartsProblem} from '../../../types/problems.ts';
import {type PlaneModelPartsGeneratorConfig, PlaneModelPartsGeneratorSchema} from './spec.ts';

const tileCounts = [2, 3, 6] as const;

export class PlaneModelPartsGenerator implements ProblemGenerator<PlaneModelPartsProblem, PlaneModelPartsGeneratorConfig> {
    type = 'shape' as const;
    schema = PlaneModelPartsGeneratorSchema;

    generate(): ProblemStub<PlaneModelPartsProblem> {
        const start = Math.floor(random() * triangleLatticeNeighbors.length);
        const tileCount = tileCounts[Math.floor(random() * tileCounts.length)]!;
        const rim = Array.from({length: tileCount + 1}, (_, index) => triangleLatticeNeighbors[(start + index) % 6]!);
        const boundary = tileCount === 6 ? rim.slice(0, -1) : [triangleLatticeCenter, ...rim];
        const placedTiles = rim.slice(0, -1).map((point, index): PlaneModelTriangle => [triangleLatticeCenter, point, rim[index + 1]!]);
        return {data: {kind: 'plane-model-parts', boundary, placedTiles}};
    }
}
