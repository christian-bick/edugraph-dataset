import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundSimulationEstimateProblem} from '../../../types/problems.ts';
import {estimateCompoundSimulation, procedures} from '../compound-chance-domain.ts';
import {CompoundChanceGeneratorSchema, type CompoundChanceGeneratorConfig} from './spec.ts';

const generatorId = 'compound-chance';
const lengths = {fixed: 16, stopped: 18, card: 25} as const;

function simulation(method: keyof typeof lengths): ProblemStub<CompoundSimulationEstimateProblem> | null {
    const tape = Array.from({length: lengths[method]}, () => Math.floor(random() * 10));
    const data = estimateCompoundSimulation(procedures[method], tape);
    return data ? {data} : null;
}

export class CompoundChanceGenerator implements ProblemGenerator<CompoundSimulationEstimateProblem, CompoundChanceGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundChanceGeneratorSchema;

    generate(config: CompoundChanceGeneratorConfig): ProblemStub<CompoundSimulationEstimateProblem> | null {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'estimate-fixed': return simulation('fixed');
            case 'estimate-stopped': return simulation('stopped');
            case 'estimate-card': return simulation('card');
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance task profile.');
        }
    }
}
