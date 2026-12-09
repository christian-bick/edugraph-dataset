import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ComplexPlaneCoordinateProblem} from '../../../types/problems.ts';
import {polarPlanePoint} from '../../../types/complex-plane-problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {ComplexPlaneCoordinatesGeneratorSchema, type ComplexPlaneCoordinatesGeneratorConfig as Config} from './spec.ts';

const id = 'complex-plane-coordinates';
// In rectangular form all rays at radius zero are the same problem, as are coterminal rays.
const rectangularLocations: readonly (readonly [number, number])[] = [[0, 0],
    ...[1, 2, 3, 4, 5, 6].flatMap(radius => Array.from({length: 12}, (_, ray) => [radius, 30 * ray] as const))];
export class ComplexPlaneCoordinatesGenerator implements ProblemGenerator<ComplexPlaneCoordinateProblem, Config> {
    readonly type = 'arithmetic' as const;
    readonly schema = ComplexPlaneCoordinatesGeneratorSchema;
    generate(config: Config): {data: ComplexPlaneCoordinateProblem} {
        validateConfigFields(id, config, ['form']);
        const {form} = config;
        if (!form || !['rectangular', 'polar', 'projections'].includes(form)) throw new GeneratorValidationError(id, 'Choose a complex coordinate representation.');
        if (form === 'rectangular') return {data: {profile: form, polar: polarPlanePoint(...pick(rectangularLocations))}};
        return {data: {profile: form, polar: polarPlanePoint(pick([0, 2, 4, 6]), pick([-90, -30, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 390]))}};
    }
}
export default new ComplexPlaneCoordinatesGenerator();
