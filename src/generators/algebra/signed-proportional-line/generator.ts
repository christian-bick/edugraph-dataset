import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SignedProportionalLineProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {SignedProportionalLineGeneratorSchema, type SignedProportionalLineGeneratorConfig} from './spec.ts';

export class SignedProportionalLineGenerator implements ProblemGenerator<SignedProportionalLineProblem, SignedProportionalLineGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SignedProportionalLineGeneratorSchema;

    generate(config: SignedProportionalLineGeneratorConfig): ProblemStub<SignedProportionalLineProblem> {
        validateConfigFields('signed-proportional-line', config, []);
        const magnitude = Math.floor(random() * 4);
        const denominator = random() < 0.5 ? 1 : 2;
        const sign = random() < 0.5 ? -1 : 1;
        const numerator = magnitude === 0 ? 0 : magnitude * sign;
        const length = 2 + Math.floor(random() * 2);
        const run = denominator * length;
        const rise = numerator * length;
        const start = {x: denominator, y: numerator};
        const comparison = {x: run, y: rise};
        return {data: {
            kind: 'signed-proportional-line',
            slope: makeSignedRational(numerator, denominator),
            origin: {x: 0, y: 0},
            comparison,
            run, rise,
            extent: Math.max(run, Math.abs(rise), 3) + 1,
            slopeTriangle: {
                start, corner: {x: comparison.x, y: start.y}, end: comparison,
                rise: comparison.y - start.y, run: comparison.x - start.x
            }
        }};
    }
}
