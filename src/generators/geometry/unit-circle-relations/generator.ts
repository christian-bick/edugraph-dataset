import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {UnitCircleProblem} from '../../../types/problems.ts';
import {UnitCircleRelationsGeneratorSchema, type UnitCircleRelationsGeneratorConfig} from './spec.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const clean = (n: number) => Math.abs(n) < 1e-12 ? 0 : n;
const endpoint = (twelfths: number): PlaneCoordinatePair =>
    [clean(Math.cos(twelfths * Math.PI / 12)), clean(Math.sin(twelfths * Math.PI / 12))];

export class UnitCircleRelationsGenerator implements ProblemGenerator<UnitCircleProblem, UnitCircleRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = UnitCircleRelationsGeneratorSchema;

    generate(config: UnitCircleRelationsGeneratorConfig) {
        validateConfigFields('unit-circle-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('unit-circle-relations', 'Choose the unit-circle relationship.');
        const base = pick([2, 3, 4]);
        const halfTurn = profile.function === 'tangent';
        const reflectOver = pick([12, 24] as const);
        const movements = {
            radian: [pick([2, 3, 4, 6, 8, 9, 10, 12, 15, 18, 20]), 'θ'],
            extension: [pick([-18, -9, -8, -4, 27, 30, 32, 33, 39]), 'θ'],
            reflection: [reflectOver - base, reflectOver === 12 ? 'π − x' : '2π − x'],
            rotation: [12 + base, 'π + x'],
            parity: [-base, '−x'],
            period: [base + (halfTurn ? 12 : 24), halfTurn ? 'x + π' : 'x + 2π']
        } as const;
        const [target, expression] = movements[profile.relation];
        const data: UnitCircleProblem = {
            function: profile.function, relation: profile.relation, inputTwelfths: target, referenceTwelfths: base,
            endpoint: endpoint(target), referenceEndpoint: endpoint(base), expression
        };
        return {data};
    }
}

export default new UnitCircleRelationsGenerator();
