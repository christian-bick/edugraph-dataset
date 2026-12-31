import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CurvedSolidSurfaceProblem} from '../../../types/problems.ts';
import {type CurvedSolidSurfaceRelationsGeneratorConfig, CurvedSolidSurfaceRelationsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'curved-solid-surface-relations';

export class CurvedSolidSurfaceRelationsGenerator implements ProblemGenerator<
    CurvedSolidSurfaceProblem, CurvedSolidSurfaceRelationsGeneratorConfig
> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = CurvedSolidSurfaceRelationsGeneratorSchema;

    generate(config: CurvedSolidSurfaceRelationsGeneratorConfig): ProblemStub<CurvedSolidSurfaceProblem> {
        validateConfigFields(GENERATOR_ID, config, ['solid']);
        if (config.solid !== 'cylinder') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected a supported cylindrical surface.');
        }

        const radius = 2 + Math.floor(6 * random());
        const height = radius + 2 + Math.floor(5 * random());
        const circumferencePiCoefficient = 2 * radius;
        const diskAreaPiCoefficient = radius * radius;
        const lateralAreaPiCoefficient = circumferencePiCoefficient * height;
        return {data: {
            kind: GENERATOR_ID, solid: config.solid, unit: 'cm', radius, height, circumferencePiCoefficient,
            diskAreaPiCoefficient, lateralAreaPiCoefficient,
            surfaceAreaPiCoefficient: lateralAreaPiCoefficient + 2 * diskAreaPiCoefficient
        }};
    }
}
