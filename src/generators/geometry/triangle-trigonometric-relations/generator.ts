import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {TriangleTrigonometricProblem} from '../../../types/problems.ts';
import {
    TriangleTrigonometricRelationsGeneratorSchema, type TriangleTrigonometricRelationsGeneratorConfig
} from './spec.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const radians = (degrees: number) => degrees * Math.PI / 180;
const degrees = (radian: number) => radian * 180 / Math.PI;
const families = ['right', 'acute', 'obtuse'] as const;
const baseAngles = {right: [90], acute: [52, 58, 64, 69, 73], obtuse: [105, 112, 121, 127, 133]} as const;

export class TriangleTrigonometricRelationsGenerator
implements ProblemGenerator<TriangleTrigonometricProblem, TriangleTrigonometricRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = TriangleTrigonometricRelationsGeneratorSchema;

    generate(config: TriangleTrigonometricRelationsGeneratorConfig) {
        validateConfigFields('triangle-trigonometric-relations', config, ['law', 'triangle', 'unknown']);
        const {law, triangle, unknown} = config;
        if (!law || !triangle || !unknown) {
            throw new GeneratorValidationError('triangle-trigonometric-relations', 'Choose the law, triangle and unknown.');
        }
        const family = triangle === 'any' ? pick(families) : triangle;
        const what = unknown === 'any' ? pick(['angle', 'length'] as const) : unknown;
        const A = pick<number>(baseAngles[family]);
        let a: number, b: number, c: number, B: number;
        if (law === 'sines') {
            a = pick([5, 6, 8, 9, 10, 12]);
            B = family === 'acute' ? pick([45, 50, 54, 60]) : pick([23, 28, 33, 38]);
            b = a * Math.sin(radians(B)) / Math.sin(radians(A));
            c = a * Math.sin(radians(180 - A - B)) / Math.sin(radians(A));
        } else {
            b = pick([6, 7, 8, 9, 10]);
            c = b + pick([-1, 0, 1, 2]);
            a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(radians(A)));
            B = degrees(Math.acos((a * a + c * c - b * b) / (2 * a * c)));
        }
        const x = A === 90 ? 0 : b * Math.cos(radians(A));
        const y = b * Math.sin(radians(A));
        const data: TriangleTrigonometricProblem = {
            kind: 'triangle-trigonometric-relations', law, family, unknown: what,
            vertices: [[0, 0], [c, 0], [x, y]], sides: [a, b, c],
            angles: [A, B, 180 - A - B], altitudeFoot: [x, 0]
        };
        return {data};
    }
}

export default new TriangleTrigonometricRelationsGenerator();
