import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {moveMarkedSolid} from '../../../types/problem-guards/solid-rigid-motion.ts';
import type {MarkedMotionSolid, SolidMotionPoint, SolidRigidMotion, SolidRigidMotionProblem} from '../../../types/solid-rigid-motion.ts';
import {type SolidRigidMotionsGeneratorConfig, SolidRigidMotionsGeneratorSchema} from './spec.ts';

const generatorId = 'solid-rigid-motions';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function selectMotion(kind: SolidRigidMotionsGeneratorConfig['motion']): SolidRigidMotion {
    switch (kind) {
        case 'rotation': return {kind, axisThrough: [draw(-1, 1), draw(-1, 1)], quarterTurn: random() < 0.5 ? 1 : -1};
        case 'reflection': return {kind, axis: random() < 0.5 ? 'x' : 'y', coordinate: draw(-1, 1)};
        case 'translation': return {kind, displacement: [draw(-7, -4), draw(-6, -3), draw(1, 3)]};
        default: throw new GeneratorValidationError(generatorId, 'Expected a supported three-dimensional movement.');
    }
}

export class SolidRigidMotionsGenerator implements ProblemGenerator<SolidRigidMotionProblem, SolidRigidMotionsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = SolidRigidMotionsGeneratorSchema;

    generate(config: SolidRigidMotionsGeneratorConfig): ProblemStub<SolidRigidMotionProblem> {
        validateConfigFields(generatorId, config, ['motion']);
        const motion = selectMotion(config.motion);
        const x = draw(3, 4), y = draw(3, 4), z = draw(2, 4);
        const width = draw(3, 5), depth = draw(3, 5);
        const step = random() < 0.5 ? -2 : 2;
        const axis = motion.kind === 'reflection' ? motion.axis : random() < 0.5 ? 'x' : 'y';
        const arrowStart = (span: number) => step > 0 ? draw(1, span - 2) : draw(2, span - 1);
        const tail: SolidMotionPoint = [x + (axis === 'x' ? arrowStart(width) : draw(1, width - 1)),
            y + (axis === 'y' ? arrowStart(depth) : draw(1, depth - 1)), z];
        const tip: SolidMotionPoint = [tail[0] + (axis === 'x' ? step : 0), tail[1] + (axis === 'y' ? step : 0), z];
        const original: MarkedMotionSolid = {box: {origin: [x, y, 0], lengths: [width, depth, z]}, arrow: {tail, tip}};
        return {data: {kind: 'solid-rigid-motion', original, motion, image: moveMarkedSolid(original, motion)}};
    }
}
