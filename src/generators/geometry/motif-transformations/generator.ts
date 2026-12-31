import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {OrnamentMotion} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {
    mapOrnamentMotif, motifOrientations, moveMotifPoint, ornamentFrame, ornamentMotifTemplates, turnMotifPoint
} from '../../../types/problem-guards/motif-transformations.ts';
import type {MotifTransformationProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {type MotifTransformationsGeneratorConfig, MotifTransformationsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'motif-transformations';

function forwardMotion(kind: OrnamentMotion['kind'], step: number, x: number, y: number): OrnamentMotion {
    switch (kind) {
        case 'translation': return {kind, offset: [step, 0]};
        case 'reflection': return {kind, axisX: x + step / 2};
        case 'rotation': {
            const quarterTurns = pick([1, 3] as const);
            return {kind, center: [x + step / 2, y + (quarterTurns === 1 ? step / 2 : -step / 2)], quarterTurns};
        }
    }
}

function reverseMotion(motion: OrnamentMotion): OrnamentMotion {
    switch (motion.kind) {
        case 'translation': return {kind: 'translation', offset: [-motion.offset[0], 0]};
        case 'reflection': return motion;
        case 'rotation': return {...motion, quarterTurns: motion.quarterTurns === 1 ? 3 : 1};
    }
}

export class MotifTransformationsGenerator implements ProblemGenerator<MotifTransformationProblem, MotifTransformationsGeneratorConfig> {
    readonly type = 'shape' as const;
    readonly schema = MotifTransformationsGeneratorSchema;

    generate(config: MotifTransformationsGeneratorConfig): ProblemStub<MotifTransformationProblem> {
        validateConfigFields(GENERATOR_ID, config, ['motion']);
        const {motion: kind} = config;
        if (kind !== 'translation' && kind !== 'reflection' && kind !== 'rotation') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected one slide, turn or flip.');
        }

        const step = pick([6, 8] as const);
        const [centerX, centerY] = [ornamentFrame.width / 2 - step / 2, pick([7, 8, 9] as const)];
        const orientation = pick(motifOrientations);
        const first = mapOrnamentMotif(pick(ornamentMotifTemplates), point => {
            const [x, y] = turnMotifPoint(point, orientation);
            return [x + centerX, y + centerY];
        });
        const forward = forwardMotion(kind, step, centerX, centerY);
        const second = mapOrnamentMotif(first, point => moveMotifPoint(point, forward));
        const prior = ([x, y]: readonly [number, number]) => [x - 2 * step, y] as const;
        const next = ([x, y]: readonly [number, number]) => [x + 2 * step, y] as const;
        const reverse = pick([false, true] as const);

        return {data: {
            kind: 'motif-transformations',
            motifs: [mapOrnamentMotif(first, prior), mapOrnamentMotif(second, prior), first, second,
                mapOrnamentMotif(first, next), mapOrnamentMotif(second, next)],
            sourceIndex: reverse ? 3 : 2,
            targetIndex: reverse ? 2 : 3,
            motion: reverse ? reverseMotion(forward) : forward
        }};
    }
}
