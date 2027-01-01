import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {GeometryClassificationPoint} from '../../../types/geometry-classification.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {QuadrilateralSideRelationsProblem} from '../../../types/problems.ts';
import {QuadrilateralSideRelationsGeneratorSchema, type QuadrilateralSideRelationsGeneratorConfig} from './spec.ts';

const shapes = {
    parallelogram: [
        [[0, 0], [6, 0], [8, 3], [2, 3]],
        [[0, 0], [7, 0], [5, 4], [-2, 4]],
        [[0, 0], [6, 0], [9, 4], [3, 4]]
    ],
    trapezoid: [
        [[0, 0], [7, 0], [5, 4], [1, 4]],
        [[0, 0], [4, 0], [8, 4], [1, 4]],
        [[0, 0], [8, 0], [7, 3], [3, 3]]
    ],
    kite: [
        [[0, 0], [3, 2], [0, 7], [-3, 2]],
        [[0, 0], [4, 3], [0, 9], [-4, 3]],
        [[0, 0], [3, 4], [0, 6], [-3, 4]]
    ]
} as const satisfies Record<string, readonly QuadrilateralSideRelationsProblem['vertices'][]>;

function rotate([x, y]: GeometryClassificationPoint, quarterTurns: number): GeometryClassificationPoint {
    const [rotatedX, rotatedY] = ([[x, y], [-y, x], [-x, -y], [y, -x]] as const)[quarterTurns]!;
    return [rotatedX + 0, rotatedY + 0];
}

export class QuadrilateralSideRelationsGenerator implements
    ProblemGenerator<QuadrilateralSideRelationsProblem, QuadrilateralSideRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = QuadrilateralSideRelationsGeneratorSchema;

    generate(config: QuadrilateralSideRelationsGeneratorConfig): ProblemStub<QuadrilateralSideRelationsProblem> {
        validateConfigFields('quadrilateral-side-relations', config, ['family']);
        if (!Object.hasOwn(shapes, config.family!)) {
            throw new GeneratorValidationError('quadrilateral-side-relations', 'Expected a supported side-relation family.');
        }
        const candidates = shapes[config.family!];
        const points = candidates[Math.floor(random() * candidates.length)]!;
        const turn = Math.floor(random() * 4);
        const start = Math.floor(random() * 4);
        const at = (offset: number) => rotate(points[(start + offset) % 4]!, turn);
        return {data: {kind: 'quadrilateral-side-relations', vertices: [at(0), at(1), at(2), at(3)]}};
    }
}
