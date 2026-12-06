import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {GradeEightPlaneMotion, GradeEightPlanePoint, PlaneMotionTrial} from '../../../types/grade-08-geometry.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {
    PlaneTransformationRelationsGeneratorSchema,
    type PlaneTransformationRelationsGeneratorConfig
} from './spec.ts';

const id = 'plane-transformation-relations';
type Relation = PlaneTransformationProblem['relation'];

export function transformPoint([x, y]: GradeEightPlanePoint, motion: GradeEightPlaneMotion): GradeEightPlanePoint {
    switch (motion.kind) {
        case 'dilation': return [motion.scale * x, motion.scale * y];
        case 'translation': return [x + motion.offset[0], y + motion.offset[1]];
        case 'reflection': return motion.axis === 'x' ? [x, -y] : [-x, y];
        case 'rotation':
            if (motion.quarterTurns === 1) return [-y, x];
            if (motion.quarterTurns === 2) return [-x, -y];
            return [y, -x];
    }
}

const distance = (a: GradeEightPlanePoint, b: GradeEightPlanePoint) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

function sourcePoints(relation: Relation, trial: number): readonly GradeEightPlanePoint[] {
    const height = 2 + trial;
    switch (relation) {
        case 'line': return [[-4, -2 - trial], [0, 0], [4, 2 + trial]];
        case 'segment': return [[-3, trial - 1], [1 + trial, trial - 1]];
        case 'angle': return [[4, 0], [0, 0], trial === 0 ? [4, 4] : [-4, 4]];
        case 'parallel': return [[-4, -height], [4, 0], [-4, 0], [4, height]];
        default: {
            const x = integer(1, 2), y = integer(1, 2);
            return [[x, y], [x + 4, y], [x + 2, y + height]];
        }
    }
}

function drawMotion(kind: GradeEightPlaneMotion['kind']): GradeEightPlaneMotion {
    switch (kind) {
        case 'dilation': return {kind, scale: random() < 0.5 ? 0.5 : 2};
        case 'translation': return {kind, offset: [integer(1, 3), -integer(1, 3)]};
        case 'reflection': return {kind, axis: random() < 0.5 ? 'x' : 'y'};
        case 'rotation': return {kind, quarterTurns: random() < 0.5 ? 1 : 3};
    }
}

export class PlaneTransformationRelationsGenerator
implements ProblemGenerator<PlaneTransformationProblem, PlaneTransformationRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneTransformationRelationsGeneratorSchema;

    generate(config: PlaneTransformationRelationsGeneratorConfig): ProblemStub<PlaneTransformationProblem> {
        validateConfigFields(id, config, ['relation', 'motionKinds']);
        const {relation, motionKinds} = config;
        if (!relation || !motionKinds?.length) throw new GeneratorValidationError(id, 'A relation and motion sequence are required.');
        const dilation = motionKinds.some(kind => kind === 'dilation');
        const experimental = relation === 'line' || relation === 'segment' || relation === 'angle' || relation === 'parallel';
        if (dilation !== (relation === 'similarity') && relation !== 'coordinates'
            || (experimental || relation === 'coordinates') && motionKinds.length !== 1) {
            throw new GeneratorValidationError(id, 'The transformation sequence must realize the selected relationship.');
        }
        const trials: PlaneMotionTrial[] = Array.from({length: experimental ? 2 : 1}, (_, index) => {
            const motions = motionKinds.map(drawMotion);
            const stages = [sourcePoints(relation, index)];
            for (const motion of motions) stages.push(stages.at(-1)!.map(point => transformPoint(point, motion)));
            return {motions, stages, correspondingMeasures: stages.map(points => {
                if (relation === 'angle') return index === 0 ? 45 : 135;
                return distance(points[0]!, points[1]!);
            })};
        });
        return {data: {kind: id, relation, trials}};
    }
}
