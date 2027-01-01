import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CurvedSolidSurfaceProblem} from '../../../types/problems.ts';
import {type CurvedSolidSurfaceRelationsGeneratorConfig, CurvedSolidSurfaceRelationsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'curved-solid-surface-relations';
const coneSections = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 5, 13], [15, 8, 17]] as const;

export class CurvedSolidSurfaceRelationsGenerator implements ProblemGenerator<
    CurvedSolidSurfaceProblem, CurvedSolidSurfaceRelationsGeneratorConfig
> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = CurvedSolidSurfaceRelationsGeneratorSchema;

    generate(config: CurvedSolidSurfaceRelationsGeneratorConfig): ProblemStub<CurvedSolidSurfaceProblem> {
        validateConfigFields(GENERATOR_ID, config, ['solid']);
        if (config.solid === 'cone') {
            const [radius, height, slantHeight] = coneSections[Math.floor(coneSections.length * random())]!;
            const diskAreaPiCoefficient = radius ** 2;
            const lateralAreaPiCoefficient = radius * slantHeight;
            return {data: {kind: GENERATOR_ID, solid: 'cone', unit: 'cm', radius, height, slantHeight, diskAreaPiCoefficient,
                lateralAreaPiCoefficient, surfaceAreaPiCoefficient: diskAreaPiCoefficient + lateralAreaPiCoefficient}};
        }
        if (config.solid === 'sphere') {
            const radius = 2 + Math.floor(12 * random());
            const greatDiskAreaPiCoefficient = radius ** 2;
            return {data: {kind: GENERATOR_ID, solid: 'sphere', unit: 'cm', radius, greatDiskAreaPiCoefficient,
                surfaceAreaPiCoefficient: 4 * greatDiskAreaPiCoefficient}};
        }
        if (config.solid !== 'cylinder') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected a supported curved solid.');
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
