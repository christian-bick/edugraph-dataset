import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {hypothesisTestContexts} from '../../../types/hypothesis-test-report.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {buildHypothesisTestReport} from '../../../types/problem-guards/hypothesis-test-report.ts';
import type {HypothesisTestReport} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {HypothesisTestReportsGeneratorSchema, type HypothesisTestReportsGeneratorConfig as Config} from './spec.ts';

const id = 'hypothesis-test-reports';
const q = (n: number, d: number) => affineScalar(BigInt(n), BigInt(d));

/** Counts around each exact critical value include evidence for both decisions. */
const designs = [
    {trials: 4, nullRate: q(1, 2), alternativeRate: q(3, 4), level: q(1, 16), counts: [3, 4]},
    {trials: 5, nullRate: q(1, 2), alternativeRate: q(3, 4), level: q(1, 10), counts: [4, 5]},
    {trials: 6, nullRate: q(1, 2), alternativeRate: q(3, 4), level: q(1, 8), counts: [4, 5, 6]},
    {trials: 7, nullRate: q(1, 2), alternativeRate: q(2, 3), level: q(1, 10), counts: [5, 6, 7]},
    {trials: 8, nullRate: q(1, 4), alternativeRate: q(1, 2), level: q(1, 10), counts: [3, 4, 5, 6]},
    {trials: 7, nullRate: q(1, 4), alternativeRate: q(3, 4), level: q(1, 5), counts: [2, 3, 4, 5]}
] as const;

export class HypothesisTestReportsGenerator implements ProblemGenerator<HypothesisTestReport, Config> {
    type: AbstractProblem['type'] = 'statistics';
    schema = HypothesisTestReportsGeneratorSchema;

    generate(config: Config): ProblemStub<HypothesisTestReport> {
        validateConfigFields(id, config, ['focus']);
        if (config.focus !== 'decision' && config.focus !== 'errors') {
            throw new GeneratorValidationError(id, 'Choose decision interpretation or conditional errors.');
        }
        const {counts, ...design} = pick(designs);
        return {data: buildHypothesisTestReport({...design, context: pick(hypothesisTestContexts), observed: pick(counts)})};
    }
}
