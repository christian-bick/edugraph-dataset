import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {DecisionPayoffProblem} from '../../../types/random-variable-problems.ts';
import {decisionProfiles, DecisionPayoffModelGeneratorSchema, type DecisionPayoffModelGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class DecisionPayoffModelGenerator implements ProblemGenerator<DecisionPayoffProblem, DecisionPayoffModelGeneratorConfig> {
    type = 'statistics' as const;
    schema = DecisionPayoffModelGeneratorSchema;

    generate(config: DecisionPayoffModelGeneratorConfig) {
        validateConfigFields('decision-payoff-model', config, ['profile']);
        const {profile} = config;
        if (!profile || !decisionProfiles.includes(profile)) {
            throw new GeneratorValidationError('decision-payoff-model', 'Choose the goal of the decision.');
        }
        const total = integer(24, 30);
        const alternative = (name: string) => {
            const both = integer(2, 8), onlyA = integer(2, 7), onlyB = integer(2, 7);
            return {name, both, onlyA, onlyB, neither: total - both - onlyA - onlyB,
                entry: integer(3, 5), success: integer(7, 16), failure: integer(0, 2)};
        };
        const data: DecisionPayoffProblem = {
            profile, total, alternatives: [alternative('Spinner A'), alternative('Spinner B')]
        };
        return {data};
    }
}
