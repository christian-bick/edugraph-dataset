import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {PlaneSimilarityDecisionProblem} from '../../../types/plane-classification-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import {transformPoint} from '../plane-motion-math.ts';
import {PlaneSimilarityRelationsGeneratorSchema, type PlaneSimilarityRelationsGeneratorConfig} from './spec.ts';

function squaredSides([a, b, c]: readonly [Point, Point, Point]): [number, number, number] {
    const square = ([x1, y1]: Point, [x2, y2]: Point) => (x2 - x1) ** 2 + (y2 - y1) ** 2;
    return [square(a, b), square(b, c), square(c, a)];
}

export class PlaneSimilarityRelationsGenerator implements ProblemGenerator<PlaneSimilarityDecisionProblem, PlaneSimilarityRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = PlaneSimilarityRelationsGeneratorSchema;

    generate() {
        const height = 2 + Math.floor(4 * random());
        const source = [[0, 0], [4, 0], [1, height]] as const;
        const scenario = Math.floor(3 * random());
        const positive = scenario !== 0;
        const scale = scenario === 1 ? 1 : 2;
        const quarterTurns = random() < 0.5 ? 1 : 3;
        const translation = [2 + Math.floor(4 * random()), 2 + Math.floor(4 * random())] as const;
        const transform = ([x, y]: Point) => transformPoint(
            transformPoint(positive ? [x * scale, y * scale] : [x * 2, y], {kind: 'rotation', quarterTurns}),
            {kind: 'translation', offset: translation}
        );
        const image = [transform(source[0]), transform(source[1]), transform(source[2])] as const;
        const data: PlaneSimilarityDecisionProblem = {source, image, sourceSquared: squaredSides(source), imageSquared: squaredSides(image),
            similarity: positive ? {scale, quarterTurns, translation} : null};
        return {data};
    }
}
