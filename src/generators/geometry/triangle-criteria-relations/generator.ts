import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {TriangleCriteriaProblem} from '../../../types/problems.ts';
import type {PlaneCoordinatePair as Pair} from '../../../types/geometry-problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {
    TriangleCriteriaRelationsGeneratorSchema,
    type TriangleCriteriaRelationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'triangle-criteria-relations';
export class TriangleCriteriaRelationsGenerator implements ProblemGenerator<TriangleCriteriaProblem, Config> {
    type = 'shape' as const;
    schema = TriangleCriteriaRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<TriangleCriteriaProblem> {
        validateConfigFields(generatorId, config, ['criterion']);
        const criterion = config.criterion;
        if (
            !criterion ||
            ![
                'sss-congruence',
                'sas-congruence',
                'asa-congruence',
                'aa-similarity',
                'sas-similarity',
                'sss-similarity'
            ].includes(criterion)
        )
            throw new GeneratorValidationError(generatorId, 'Choose a sufficient triangle criterion.');
        const scale = criterion.endsWith('congruence') ? 1 : pick([0.5, 1.5, 2]);
        const givenAngleA = pick([31, 39, 47, 54, 62]),
            angleB = pick([42, 51, 58, 66]),
            angleO = 180 - givenAngleA - angleB;
        const sideAB = pick([6, 8, 10, 12]),
            rad = (degrees: number) => (degrees * Math.PI) / 180;
        // The sine rule determines the lengths of the crossing rays for this sample illustration.
        const oa = (sideAB * Math.sin(rad(angleB))) / Math.sin(rad(angleO)),
            ob = (sideAB * Math.sin(rad(givenAngleA))) / Math.sin(rad(angleO));
        const heading = rad(pick([-18, -8, 0, 14, 24])),
            direction = (length: number, theta: number): Pair => [length * Math.cos(theta), length * Math.sin(theta)];
        const A = direction(oa, heading),
            B = direction(ob, heading + rad(angleO));
        const opposite = ([x, y]: Pair, k: number): Pair => [-k * x, -k * y];
        return {
            data: {
                kind: 'triangle-criteria-relations',
                criterion,
                scale,
                givenAngleA,
                exteriorAngleC: 180 - givenAngleA,
                sideAB,
                sideCD: scale * sideAB,
                points: {O: [0, 0], A, B, C: opposite(A, scale), D: opposite(B, scale), X: opposite(A, scale * 1.65)}
            }
        };
    }
}
export default new TriangleCriteriaRelationsGenerator();
