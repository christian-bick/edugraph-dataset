import {validateConfigFields} from '../../../lib/errors.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionScaleComparisonProblem} from '../../../types/problems.ts';
import {buildFractionScaleComparison, fractionScaleDomain, selectFractionScaleFrame} from '../fraction-scale-domain.ts';
import {admittedNumberPartition} from '../candidate-number-partition.ts';
import {admittedPartitions, FractionScalingGeneratorSchema, type FractionScalingGeneratorConfig} from './spec.ts';

export class FractionScalingGenerator implements ProblemGenerator<FractionScaleComparisonProblem, FractionScalingGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionScalingGeneratorSchema;

    generate(config: FractionScalingGeneratorConfig): ProblemStub<FractionScaleComparisonProblem> {
        validateConfigFields('fraction-scaling', config, ['numberProfile']);
        const profile = admittedNumberPartition(config.numberProfile!, admittedPartitions, 'fraction-scaling');
        const domain = fractionScaleDomain('analogy', profile.shape, createCanonicalNumericRange(profile.upper));
        const rows = profile.candidateIndices.map(index => domain[index]!);
        return {data: buildFractionScaleComparison(selectFractionScaleFrame(rows, profile.shape, random), profile.shape)};
    }
}
