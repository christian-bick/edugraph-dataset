import {validateConfigFields} from '../../../lib/errors.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import type {MetricMap} from '../../../types/plane-classification-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneMapMetricProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {transformPoint} from '../plane-motion-math.ts';
import {
    PlaneMapMetricRelationsGeneratorSchema,
    type PlaneMapMetricRelationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'plane-map-metric-relations';

export class PlaneMapMetricRelationsGenerator implements ProblemGenerator<PlaneMapMetricProblem, Config> {
    type = 'shape' as const;
    schema = PlaneMapMetricRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<PlaneMapMetricProblem> {
        validateConfigFields(generatorId, config, []);
        const x = pick([-3, -1, 0, 2]),
            y = pick([-2, 0, 1, 3]),
            t = pick([1, 2, 3]);
        const points: PlaneMapMetricProblem['points'] = [
            [x, y],
            [x + t, y + t],
            [x + t, y - t]
        ];
        const maps: MetricMap[] = [
            {
                kind: 'translation',
                offset: pick([
                    [3, -2],
                    [-1, 4],
                    [2, 1]
                ] as const)
            },
            {kind: 'dilation', scale: pick([0.5, 2] as const)},
            {kind: 'horizontal-stretch', factor: pick([2, 3] as const)}
        ];
        const first = pick([0, 1, 2]); // Map letters vary independently of the property being classified.
        const trials = [...maps.slice(first), ...maps.slice(0, first)].map(map => {
            const apply = (p: Point): Point =>
                map.kind === 'horizontal-stretch' ? [p[0] * map.factor, p[1]] : transformPoint(p, map);
            const image: PlaneMapMetricProblem['points'] = [apply(points[0]), apply(points[1]), apply(points[2])];
            const [o, a, b] = image;
            const u = [a[0] - o[0], a[1] - o[1]] as const,
                v = [b[0] - o[0], b[1] - o[1]] as const;
            return {map, image, squaredLengthOA: u[0] ** 2 + u[1] ** 2, dotProduct: u[0] * v[0] + u[1] * v[1]};
        });
        return {data: {kind: 'plane-map-metric-relations', points, trials}};
    }
}
export default new PlaneMapMetricRelationsGenerator();
