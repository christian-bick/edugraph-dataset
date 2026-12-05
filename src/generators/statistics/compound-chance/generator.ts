import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompoundChanceProblem} from '../../../types/problems.ts';
import {compoundProbability, designCompoundSimulation, enumerateCompoundTrial, estimateCompoundSimulation, identifyCompoundEvent, procedures} from './domain.ts';
import {CompoundChanceGeneratorSchema, type CompoundChanceGeneratorConfig} from './spec.ts';

const generatorId = 'compound-chance';
const lengths = {fixed: 16, stopped: 18, card: 25} as const;

function simulation(method: keyof typeof lengths): ProblemStub<CompoundChanceProblem> | null {
    const tape = Array.from({length: lengths[method]}, () => Math.floor(random() * 10));
    const data = estimateCompoundSimulation(procedures[method], tape);
    return data ? {data} : null;
}

export class CompoundChanceGenerator implements ProblemGenerator<CompoundChanceProblem, CompoundChanceGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = CompoundChanceGeneratorSchema;

    generate(config: CompoundChanceGeneratorConfig): ProblemStub<CompoundChanceProblem> | null {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'count-dice': return {data: compoundProbability('dice')};
            case 'count-card': return {data: compoundProbability('card')};
            case 'enumerate-fixed': return {data: enumerateCompoundTrial('two-tosses')};
            case 'enumerate-stopped': return {data: enumerateCompoundTrial('heads-or-two')};
            case 'identify-dice': return {data: identifyCompoundEvent('dice')};
            case 'identify-card': return {data: identifyCompoundEvent('card')};
            case 'design-open': return {data: designCompoundSimulation('open')};
            case 'design-fixed': return {data: designCompoundSimulation('fixed')};
            case 'design-stopped': return {data: designCompoundSimulation('stopped')};
            case 'design-card': return {data: designCompoundSimulation('card')};
            case 'estimate-fixed': return simulation('fixed');
            case 'estimate-stopped': return simulation('stopped');
            case 'estimate-card': return simulation('card');
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported compound-chance task profile.');
        }
    }
}
