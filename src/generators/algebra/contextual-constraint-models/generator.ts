import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ContextCondition} from '../../../types/contextual-constraint-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ContextualConstraintProblem} from '../../../types/problems.ts';
import {
    ContextualConstraintModelsGeneratorSchema, type ContextualConstraintModelsGeneratorConfig
} from './spec.ts';

const scenarios = [
    {situation: 'A cafe prepares a snack order.', items: ['fruit cups', 'sandwiches', 'salad boxes'], unit: 'items'},
    {situation: 'A library orders supplies for a workshop.', items: ['pencils', 'notebooks', 'folders'], unit: 'items'},
    {situation: 'A shop prepares a shipment of plants.', items: ['herbs', 'flowers', 'seedlings'], unit: 'plants'}
] as const;
const between = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1));

export class ContextualConstraintModelsGenerator
    implements ProblemGenerator<ContextualConstraintProblem, ContextualConstraintModelsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualConstraintModelsGeneratorSchema;

    generate(config: ContextualConstraintModelsGeneratorConfig) {
        validateConfigFields('contextual-constraint-models', config, ['constraint']);
        const {constraint} = config;
        if (!constraint) throw new GeneratorValidationError('contextual-constraint-models', 'Choose a constraint profile.');
        const scene = scenarios[between(0, scenarios.length - 1)]!;
        const itemCount = constraint === 'implicit-two' ? 2 : 3;
        const basePrice = between(2, 5);
        const step = between(1, 3);
        const quantities = scene.items.slice(0, itemCount).map((name, index) => ({
            symbol: ['x', 'y', 'z'][index]!, name, unit: scene.unit, cost: basePrice + index * step
        }));
        const feasible = quantities.map(() => between(2, 6));
        const costs = quantities.map(quantity => quantity.cost);
        const cost = costs.reduce((sum, price, index) => sum + price * feasible[index]!, 0);
        const total = feasible.reduce((sum, n) => sum + n, 0);
        const spending = (relation: ContextCondition['relation'], bound = cost): ContextCondition =>
            ({quantity: 'cost', coefficients: costs, relation, bound});
        const count = (relation: ContextCondition['relation']): ContextCondition =>
            ({quantity: 'total', coefficients: quantities.map(() => 1), relation, bound: total});
        const cap = between(0, 1) === 0 ? spending('≤') : spending('<', cost + 1);
        const conditions = {
            equation: [spending('=')],
            inequality: [cap],
            'system-equations': [count('='), spending('=')],
            'system-inequalities': [count('≥'), cap],
            mixed: [count('='), cap],
            'implicit-two': [spending('=')],
            'implicit-three': [spending('=')]
        }[constraint];
        const fractional = [feasible[0]! + 0.5, feasible[1]! - 1, feasible[2]! + 0.5];
        const overBudget = feasible.map((n, i) => n + (i === 0 ? 1 : 0));
        const options = itemCount === 2 ? [feasible, overBudget] : [feasible, overBudget, fractional];
        const offset = between(0, options.length - 1);

        return {data: {
            situation: scene.situation, quantities, conditions,
            options: [...options.slice(offset), ...options.slice(0, offset)]
        }};
    }
}

export default new ContextualConstraintModelsGenerator();
