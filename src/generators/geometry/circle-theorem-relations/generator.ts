import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {circleTheorem} from '../../../types/circle-theorem-problems.ts';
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
        if (!relation || !['chord-radius', 'central-inscribed', 'circumscribed', 'diameter-angle', 'radius-tangent','cyclic-quadrilateral'].includes(relation)) {
            throw new GeneratorValidationError('circle-theorem-relations', 'Expected a supported circle relationship.');
        }
        const bearing = pick([0, 30, 60, 90, 150, 210, 270, 315]), delta = pick([45, 50, 60]);
        const vertex = bearing + (relation === 'central-inscribed' && random() < 0.5 ? pick([-18, 12]) : pick([145, 180, 215]));
        return {data: circleTheorem(relation, [pick([-2, 0, 3]), pick([-1, 0, 2])], pick([2, 3, 4, 5]), bearing, delta, vertex)};
    }
}
