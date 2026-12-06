import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('declares multistep approximation with no other rational-calculation profile in the reasonableness contract', () => {
    expect(spec.generalLabels).toContain(Area.NumericApproximation);
    expect(spec.generalLabels).toContain(Scope.MultiStep);
    expect(getAcceptedGeneratorProblemTypes('AnswerReasonablenessProblem')).toEqual([
        'AnswerReasonablenessProblem', 'ArithmeticEstimationProblem', 'RationalEstimateCalculationProblem'
    ]);
});
