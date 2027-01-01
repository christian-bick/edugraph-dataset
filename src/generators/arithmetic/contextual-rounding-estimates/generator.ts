import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {contextualEstimateEvidence} from '../../../types/problem-guards/contextual-rounding.ts';
import type {ContextualRoundingEstimateProblem} from '../../../types/problems.ts';
import {estimateFrames, estimatePlaces, estimateThreshold} from './domain.ts';
import {type ContextualRoundingEstimatesGeneratorConfig, ContextualRoundingEstimatesGeneratorSchema, spec} from './spec.ts';

const generatorId = 'contextual-rounding-estimates';

export class ContextualRoundingEstimatesGenerator implements ProblemGenerator<ContextualRoundingEstimateProblem, ContextualRoundingEstimatesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = ContextualRoundingEstimatesGeneratorSchema;
    readonly spec = spec;

    generate(config: ContextualRoundingEstimatesGeneratorConfig): ProblemStub<ContextualRoundingEstimateProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        const operation = config.operation!;
        if (!Object.hasOwn(estimateFrames, operation)) {
            throw new GeneratorValidationError(generatorId, 'Expected one of the four arithmetic operations.');
        }
        const place = random() < 0.5 ? 10 : 100;
        const candidates = estimateFrames[operation][place];
        const frame = candidates[Math.floor(random() * candidates.length)]!;
        const meetsThreshold = random() < 0.5;
        const gap = 1 + Math.floor(random() * 3);
        const premise = {kind: 'contextual-rounding-estimate', operation, operands: [...frame.operands],
            tolerance: frame.tolerance, places: estimatePlaces, threshold: estimateThreshold(frame, meetsThreshold, gap)} as const;
        const evidence = contextualEstimateEvidence(premise);
        if (!evidence) throw new GeneratorValidationError(generatorId, 'The estimate frame needs at least one adequate rounding place.');
        return {data: {...premise, evidence}};
    }
}
