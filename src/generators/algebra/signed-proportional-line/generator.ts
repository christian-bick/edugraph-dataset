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
        const numerator = Math.floor(random() * 7) - 3;
        const denominator = random() < 0.5 ? 1 : 2;
        const length = 2 + Math.floor(random() * 2);
        const run = denominator * length;
        const rise = numerator * length;
        return {data: {
            kind: 'signed-proportional-line',
            slope: makeSignedRational(numerator, denominator),
            origin: {x: 0, y: 0},
            comparison: {x: run, y: rise},
            run, rise,
            extent: Math.max(run, Math.abs(rise), 3) + 1
        }};
    }
}
