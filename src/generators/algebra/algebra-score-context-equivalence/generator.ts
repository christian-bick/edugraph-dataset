import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AlgebraScoreContextProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {buildScoreNormalization} from '../algebra-equivalence-draw.ts';
import {AlgebraScoreContextEquivalenceGeneratorSchema, type AlgebraScoreContextEquivalenceGeneratorConfig} from './spec.ts';

// Neither the adjustment nor the net effect on changes in the starting score can vanish.
const multipliers = [[1, 20], [1, 4], [1, 2], [2, 3], [-1, 4], [-1, 2], [-3, 2]] as const;
const offsets = [[1, 2], [1, 1], [3, 2], [2, 1], [-1, 2], [-1, 1], [-3, 2], [-2, 1]] as const;
const pick = <T>(pool: readonly T[]): T => pool[Math.floor(random() * pool.length)]!;
const rational = ([numerator, denominator]: readonly [number, number]) => makeSignedRational(numerator, denominator);

export class AlgebraScoreContextEquivalenceGenerator implements
    ProblemGenerator<AlgebraScoreContextProblem, AlgebraScoreContextEquivalenceGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = AlgebraScoreContextEquivalenceGeneratorSchema;

    generate(config: AlgebraScoreContextEquivalenceGeneratorConfig): ProblemStub<AlgebraScoreContextProblem> {
        validateConfigFields('algebra-score-context-equivalence', config, []);
        return {data: buildScoreNormalization(rational(pick(multipliers)), rational(pick(offsets)), false)};
    }
}
