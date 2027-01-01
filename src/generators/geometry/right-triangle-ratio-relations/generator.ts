import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {RightTriangleRatioProblem} from '../../../types/problems.ts';
import {rightTriangleRatioIdentityProof, type ExactTriangleSide} from '../../../types/right-triangle-ratio-problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {RightTriangleRatioRelationsGeneratorSchema, type RightTriangleRatioRelationsGeneratorConfig} from './spec.ts';

const exact = (coefficient: number, radicand: ExactTriangleSide['radicand'] = 1): ExactTriangleSide => ({coefficient, radicand});
const length = ({coefficient, radicand}: ExactTriangleSide) => coefficient * Math.sqrt(radicand);
const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const;

export class RightTriangleRatioRelationsGenerator
implements ProblemGenerator<RightTriangleRatioProblem, RightTriangleRatioRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = RightTriangleRatioRelationsGeneratorSchema;

    generate(config: RightTriangleRatioRelationsGeneratorConfig) {
        validateConfigFields('right-triangle-ratio-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('right-triangle-ratio-relations', 'Choose the right-triangle task.');
        const factor = pick([1, 2, 3, 4]);
        const specialAngle = pick([30, 45, 60] as const);
        const [u, v, w] = pick(triples);
        let adjacent = exact(u * factor), opposite = exact(v * factor), hypotenuse = exact(w * factor);
        if (profile.family === 'special') {
            adjacent = exact(factor, specialAngle === 30 ? 3 : 1);
            opposite = exact(factor, specialAngle === 60 ? 3 : 1);
            hypotenuse = specialAngle === 45 ? exact(factor, 2) : exact(2 * factor);
        }
        const angleDegrees = Math.atan2(length(opposite), length(adjacent)) * 180 / Math.PI;
        const requestedMeasure = profile.family === 'measure-length' ? 'length' : profile.family === 'measure-angle' ? 'angle' : undefined;
        const data: RightTriangleRatioProblem = {
            ratio: profile.ratio, adjacent, opposite, hypotenuse,
            angleDegrees,
            ...(requestedMeasure && {requestedMeasure}),
            cofunctionWitness: profile.family === 'cofunction' || profile.family === 'acute-measure'
                ? {acute: angleDegrees, complement: 90 - angleDegrees, commonLeg: opposite} : null,
            similarityScale: pick([2, 3, 4]),
            complementary: {
                angle: profile.family === 'acute-measure' ? randomInteger(1, 179) / 2 : pick([27, 38, 43, 57, 62, 73]),
                given: pick(['sine', 'cosine'])
            },
            specialAngle, scenario: pick(['inclined-walkway', 'roof-strut', 'sloped-trail']),
            ...(profile.family === 'identity-proof' ? {identityProof: rightTriangleRatioIdentityProof()} : {})
        };
        return {data};
    }
}

export default new RightTriangleRatioRelationsGenerator();
