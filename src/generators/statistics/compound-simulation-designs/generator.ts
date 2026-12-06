import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundSimulationDesignProblem} from '../../../types/problems.ts';
import {designCompoundSimulation} from '../compound-chance-domain.ts';
import {CompoundSimulationDesignsGeneratorSchema, type CompoundSimulationDesignsGeneratorConfig} from './spec.ts';

const generatorId = 'compound-simulation-designs';

export class CompoundSimulationDesignsGenerator implements ProblemGenerator<CompoundSimulationDesignProblem, CompoundSimulationDesignsGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundSimulationDesignsGeneratorSchema;

    generate(config: CompoundSimulationDesignsGeneratorConfig): ProblemStub<CompoundSimulationDesignProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'design-open': return {data: designCompoundSimulation('open')};
            case 'design-fixed': return {data: designCompoundSimulation('fixed')};
            case 'design-stopped': return {data: designCompoundSimulation('stopped')};
            case 'design-card': return {data: designCompoundSimulation('card')};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance profile.');
        }
    }
}
