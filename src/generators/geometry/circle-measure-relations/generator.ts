import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CircleMeasureRelationProblem} from '../../../types/problems.ts';
import {multiplyAffineScalars} from '../../algebra/algebra-affine-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {CircleMeasureRelationsGeneratorSchema, type CircleMeasureRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'circle-measure-relations';
const sites = ['garden', 'fountain', 'courtyard'] as const;

export class CircleMeasureRelationsGenerator implements ProblemGenerator<CircleMeasureRelationProblem, CircleMeasureRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = CircleMeasureRelationsGeneratorSchema;

    generate(config: CircleMeasureRelationsGeneratorConfig): ProblemStub<CircleMeasureRelationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile !== 'area' && profile !== 'circumference' && profile !== 'area-circumference') {
            throw new GeneratorValidationError(generatorId, 'Choose an exact circle measure relation.');
        }
        const radius = makeSignedRational(4 + Math.floor(random() * 17), 2);
        const diameter = multiplyAffineScalars(radius, makeSignedRational(2, 1));
        return {data: {
            kind: 'circle-measure-relations', profile,
            site: sites[Math.floor(random() * sites.length)]!,
            dimension: random() < 0.5 ? 'radius' : 'diameter', radius, diameter,
            areaPiCoefficient: multiplyAffineScalars(radius, radius), circumferencePiCoefficient: diameter
        }};
    }
}
