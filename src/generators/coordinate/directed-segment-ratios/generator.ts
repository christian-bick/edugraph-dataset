import {validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DirectedSegmentRatioProblem} from '../../../types/problems.ts';
import {directedSegmentRatio} from '../../../types/problem-guards/coordinate-measures.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {DirectedSegmentRatiosGeneratorSchema, type DirectedSegmentRatiosGeneratorConfig} from './spec.ts';

export class DirectedSegmentRatiosGenerator implements ProblemGenerator<DirectedSegmentRatioProblem, DirectedSegmentRatiosGeneratorConfig> {
    type = 'shape' as const;
    schema = DirectedSegmentRatiosGeneratorSchema;

    generate(config: DirectedSegmentRatiosGeneratorConfig): ProblemStub<DirectedSegmentRatioProblem> {
        validateConfigFields('directed-segment-ratios', config, []);
        const start = {x: randomInteger(-4, 2), y: randomInteger(-4, 2)};
        const [dx, dy] = pick([[4, 0], [0, 5], [5, 3], [4, -2], [3, 5], [6, 4]] as const);
        const end = {x: start.x + dx, y: start.y + dy};
        const [m, n] = pick([[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 4], [4, 3]] as const);
        return {data: pick([true, false]) ? directedSegmentRatio(start, end, m, n) : directedSegmentRatio(end, start, m, n)};
    }
}
