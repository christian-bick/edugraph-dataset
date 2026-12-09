import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {DirectedVector, PlaneVector} from '../../../types/geometric-vector-pair-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {GeometricVectorPairProblem} from '../../../types/problems.ts';
import {GeometricVectorPairGeneratorSchema, type GeometricVectorPairGeneratorConfig} from './spec.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const magnitudes = [2, 3, 4, 5, 6];
const angles = Array.from({length: 12}, (_, i) => i * 30);
const clean = (n: number) => Math.abs(n) < 1e-12 ? 0 : n;

function fromPolar(magnitude: number, angle: number): DirectedVector {
    const theta = angle * Math.PI / 180;
    return {magnitude, angle, components: [clean(magnitude * Math.cos(theta)), clean(magnitude * Math.sin(theta))]};
}

function fromComponents(x: number, y: number): DirectedVector {
    const components: PlaneVector = [clean(x), clean(y)];
    const angle = (Math.atan2(components[1], components[0]) * 180 / Math.PI + 360) % 360;
    return {components, magnitude: Math.hypot(...components), angle};
}

export class GeometricVectorPairGenerator implements ProblemGenerator<GeometricVectorPairProblem, GeometricVectorPairGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = GeometricVectorPairGeneratorSchema;

    generate(config: GeometricVectorPairGeneratorConfig) {
        validateConfigFields('geometric-vector-pair', config, ['construction']);
        const {construction} = config;
        if (!construction) throw new GeneratorValidationError('geometric-vector-pair', 'Choose a vector construction.');
        const direction = pick(angles);
        const turn = pick([30, 60, 90, 120, 150, 210, 240, 270, 300, 330]);
        const first = fromPolar(pick(magnitudes), direction);
        const second = fromPolar(pick(magnitudes), (direction + turn) % 360);
        const [u, v] = first.components, [x, y] = second.components;
        const sum = fromComponents(u + x, v + y), difference = fromComponents(u - x, v - y);
        const opposite: PlaneVector = [clean(-x), clean(-y)];
        return {data: {construction, first, second, sum, difference, opposite}};
    }
}

export default new GeometricVectorPairGenerator();
