import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {SlopeTriangle} from '../../../types/equations-and-slope.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SlopeTriangleProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {SlopeTriangleConfigurationsGeneratorSchema, type SlopeTriangleConfigurationsGeneratorConfig} from './spec.ts';

const id = 'slope-triangle-configurations';
const obliqueNumerators = [-2, -1, 1, 2] as const;
const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class SlopeTriangleConfigurationsGenerator implements ProblemGenerator<SlopeTriangleProblem, SlopeTriangleConfigurationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SlopeTriangleConfigurationsGeneratorSchema;

    generate(config: SlopeTriangleConfigurationsGeneratorConfig): ProblemStub<SlopeTriangleProblem> {
        validateConfigFields(id, config, ['profile']);
        const {profile} = config;
        if (profile !== 'similar-triangles' && profile !== 'through-origin' && profile !== 'with-intercept') {
            throw new GeneratorValidationError(id, 'Unknown slope configuration.');
        }
        const numerator = choose(profile === 'similar-triangles' ? obliqueNumerators : [...obliqueNumerators, 0]);
        const denominator = choose([1, 2]);
        const intercept = profile === 'through-origin' ? 0 : choose(profile === 'with-intercept' ? [-3, -2, -1, 1, 2, 3] : [-1, 0, 1]);
        const firstLength = choose([1, 2]);
        const secondLength = choose([firstLength + 1, firstLength + 2]);
        // All x-values are multiples of the original denominator, keeping both line points integral.
        const triangle = (firstMultiple: number, lastMultiple: number): SlopeTriangle => {
            const start = {x: firstMultiple * denominator, y: intercept + firstMultiple * numerator};
            const end = {x: lastMultiple * denominator, y: intercept + lastMultiple * numerator};
            return {start, corner: {x: end.x, y: start.y}, end, rise: end.y - start.y, run: end.x - start.x};
        };
        const triangles = [triangle(-firstLength, 0), triangle(0, secondLength)] as const;
        const extent = Math.max(...triangles.flatMap(({start, end}) =>
            [Math.abs(start.x), Math.abs(start.y), Math.abs(end.x), Math.abs(end.y)])) + 1;
        return {data: {kind: id, profile, slope: makeSignedRational(numerator, denominator), intercept, triangles, extent}};
    }
}
