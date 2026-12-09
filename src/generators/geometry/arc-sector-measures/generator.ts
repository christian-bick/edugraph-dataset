import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ExactArcAngle} from '../../../types/arc-sector-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ArcSectorMeasuresProblem} from '../../../types/problems.ts';
import {affineScalar, multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import {arcSectorEvidence} from '../../../types/problem-guards/arc-sector.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {ArcSectorMeasuresGeneratorSchema, type ArcSectorMeasuresGeneratorConfig} from './spec.ts';

const q = (n: number, d = 1) => affineScalar(BigInt(n),BigInt(d));
const plain = (n: number, d = 1): ExactArcAngle => ({coefficient: q(n,d), piPower: 0});
const pi = (n: number, d = 1): ExactArcAngle => ({coefficient: q(n,d), piPower: 1});
const angles = {
    'similar-arcs': [plain(1),plain(2),plain(4),pi(1,3),pi(3,4),pi(4,3)],
    'radian-ratio': [plain(1,2),plain(1),plain(3,2),plain(5,2),plain(4),pi(1,2),pi(3,4),pi(4,3)],
    'sector-share': [pi(1,6),pi(1,3),pi(1,2),pi(2,3),pi(1),pi(3,2),plain(1),plain(5,2),plain(4)]
} as const;
export class ArcSectorMeasuresGenerator implements ProblemGenerator<ArcSectorMeasuresProblem, ArcSectorMeasuresGeneratorConfig> {
    type = 'shape' as const;
    schema = ArcSectorMeasuresGeneratorSchema;
    generate(config: ArcSectorMeasuresGeneratorConfig): ProblemStub<ArcSectorMeasuresProblem> {
        validateConfigFields('arc-sector-measures', config, ['relation']);
        const {relation} = config;
        if (relation !== 'similar-arcs' && relation !== 'radian-ratio' && relation !== 'sector-share') {
            throw new GeneratorValidationError('arc-sector-measures', 'Choose similar arcs, a radian ratio, or a sector share.');
        }
        const radius = q(randomInteger(2,9),pick([1,1,2]));
        const dilation = pick([q(1,2),q(2,3),q(3,2),q(2),q(5,2)]);
        return {data: arcSectorEvidence(radius, multiplyAffineScalars(radius, dilation), pick(angles[relation]), pick(['cm','m']))};
    }
}
