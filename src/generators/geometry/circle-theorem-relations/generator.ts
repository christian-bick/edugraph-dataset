import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {circleTheorem, makeDiameterTangentConstruction} from '../../../types/circle-theorem-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {CircleTheoremProblem} from '../../../types/problems.ts';
import {CircleTheoremRelationsGeneratorSchema, type CircleTheoremRelationsGeneratorConfig as Config} from './spec.ts';

const pick = <T>(a: readonly T[]): T => a[Math.floor(random() * a.length)]!;
export class CircleTheoremRelationsGenerator implements ProblemGenerator<CircleTheoremProblem, Config> {
    readonly type = 'shape' as const;
    readonly schema = CircleTheoremRelationsGeneratorSchema;
    generate(config: Config) {
        validateConfigFields('circle-theorem-relations', config, ['relation']);
        const {relation} = config;
        if (relation === 'semicircle-angle') {
            const givenVertex = pick(['A', 'B'] as const);
            const givenDegrees = pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const);
            const bearing = pick([0, 30, 60, 90, 150, 210, 270, 315]);
            const vertex = bearing + (givenVertex === 'A' ? 90 : -90) + pick([-2, 2]) * givenDegrees;
            const data = circleTheorem('diameter-angle', [pick([-2, 0, 3]), pick([-1, 0, 2])], pick([2, 3, 4, 5]), bearing, 90, vertex);
            return {data: {...data, angleStudy: {givenVertex, givenDegrees, missingDegrees: 90 - givenDegrees}}};
        }
        if (relation === 'diameter-tangent') {
            return {data: makeDiameterTangentConstruction([pick([-2, 0, 3]), pick([-1, 0, 2])], pick([2, 3, 4, 5]),
                pick([0, 30, 60, 90, 150, 210, 270, 315]), pick([1.4, 1.7, 2.1, 2.5]))};
        }
        if (!relation || !['chord-radius', 'central-inscribed', 'circumscribed', 'diameter-angle', 'radius-tangent','cyclic-quadrilateral'].includes(relation)) {
            throw new GeneratorValidationError('circle-theorem-relations', 'Expected a supported circle relationship.');
        }
        const bearing = pick([0, 30, 60, 90, 150, 210, 270, 315]), delta = pick([45, 50, 60]);
        const vertex = bearing + (relation === 'central-inscribed' && random() < 0.5 ? pick([-18, 12]) : pick([145, 180, 215]));
        return {data: circleTheorem(relation, [pick([-2, 0, 3]), pick([-1, 0, 2])], pick([2, 3, 4, 5]), bearing, delta, vertex)};
    }
}
