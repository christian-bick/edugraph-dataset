import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AdditiveChangeProblem} from '../../../types/problems.ts';
import {additiveChangeCounts} from './domain.ts';
import {type AdditiveChangeModelsGeneratorConfig, AdditiveChangeModelsGeneratorSchema, spec} from './spec.ts';

export class AdditiveChangeModelsGenerator implements ProblemGenerator<AdditiveChangeProblem, AdditiveChangeModelsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = AdditiveChangeModelsGeneratorSchema;
    readonly spec = spec;

    generate(config: AdditiveChangeModelsGeneratorConfig): ProblemStub<AdditiveChangeProblem> {
        validateConfigFields('additive-change-models', config, ['operation']);
        const operation = config.operation!;
        if (!Object.hasOwn(additiveChangeCounts, operation)) {
            throw new GeneratorValidationError('additive-change-models', 'Expected addition or subtraction.');
        }

        const candidates = additiveChangeCounts[operation];
        const [initialCount, changeCount] = candidates[Math.floor(random() * candidates.length)]!;
        const initialObjectIds = Array.from({length: initialCount}, (_, index) => index + 1);
        if (operation === 'addition') {
            const changedObjectIds = Array.from({length: changeCount}, (_, index) => initialCount + index + 1);
            return {data: {kind: 'additive-change', operation, initialObjectIds, changedObjectIds,
                resultObjectIds: [...initialObjectIds, ...changedObjectIds]}};
        }

        const available = [...initialObjectIds];
        const removed = new Set<number>();
        for (let index = 0; index < changeCount; index++) {
            const [selected] = available.splice(Math.floor(random() * available.length), 1);
            removed.add(selected!);
        }
        const changedObjectIds = initialObjectIds.filter(id => removed.has(id));
        return {data: {kind: 'additive-change', operation, initialObjectIds, changedObjectIds, resultObjectIds: available}};
    }
}
