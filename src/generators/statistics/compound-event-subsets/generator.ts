import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {EventSetDescriptionProblem, EventSubsetProblem} from '../../../types/problems.ts';
import {sampleCompoundIdentification} from '../compound-chance-domain.ts';
import {CompoundEventSubsetsGeneratorSchema, type CompoundEventSubsetsGeneratorConfig} from './spec.ts';

const generatorId = 'compound-event-subsets';

function numberedSpinner(operation: EventSetDescriptionProblem['operation']): EventSetDescriptionProblem {
    const upper = 10 + Math.floor(5 * random());
    const threshold = 4 + Math.floor((upper - 6) * random());
    const universe = Array.from({length: upper}, (_, i) => i + 1);
    const first = universe.filter(n => n % 2 === 0);
    const second = universe.filter(n => n >= threshold);
    const excluded = random() < 0.5 ? 'A' : 'B';
    const highlight = universe.filter(value => {
        const a = first.includes(value), b = second.includes(value);
        switch (operation) {
            case 'attributes': return excluded === 'A' ? a : b;
            case 'union': return a || b;
            case 'intersection': return a && b;
            case 'complement': return excluded === 'A' ? !a : !b;
        }
    });
    return {operation, universe, first, second, threshold, excluded, highlight};
}

export class CompoundEventSubsetsGenerator implements ProblemGenerator<EventSubsetProblem, CompoundEventSubsetsGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundEventSubsetsGeneratorSchema;

    generate(config: CompoundEventSubsetsGeneratorConfig): ProblemStub<EventSubsetProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'identify-dice': return {data: sampleCompoundIdentification('dice')};
            case 'identify-card': return {data: sampleCompoundIdentification('card')};
            case 'attributes':
            case 'union':
            case 'intersection':
            case 'complement':
                return {data: numberedSpinner(config.profile)};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance profile.');
        }
    }
}
