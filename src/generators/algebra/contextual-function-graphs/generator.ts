import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ContextualFunctionGraphProblem} from '../../../types/contextual-function-graph-problems.ts';
import {ContextualFunctionGraphsGeneratorSchema, type ContextualFunctionGraphsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class ContextualFunctionGraphsGenerator implements ProblemGenerator<ContextualFunctionGraphProblem, ContextualFunctionGraphsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualFunctionGraphsGeneratorSchema;

    generate(config: ContextualFunctionGraphsGeneratorConfig) {
        validateConfigFields('contextual-function-graphs', config, ['feature']);
        const {feature} = config;
        if (!feature) throw new GeneratorValidationError('contextual-function-graphs', 'Choose the stated feature.');
        const cutoff = integer(2, 4), rise = integer(2, 5), level = integer(-4, 4);
        const start = feature === 'initial' && random() < 0.5 ? 1 : 0;
        const repeats = feature === 'period';
        const closesAt = repeats ? 4 * cutoff : 2 * cutoff;
        const value = (x: number) => {
            switch (feature) {
                case 'zero':
                case 'sign': return rise * (x - cutoff);
                case 'initial': return level + rise * (x - start);
                case 'end': return level + rise * 2 ** -x;
                case 'period': return level + rise * (cutoff - Math.abs(x % (2 * cutoff) - cutoff));
                case 'monotonicity':
                case 'extremum':
                case 'symmetry': return level + rise * (cutoff - Math.abs(x - cutoff));
            }
        };
        const points = Array.from({length: closesAt - start + 1}, (_, i) => ({x: i + start, y: value(i + start)}));
        return {data: {feature, points, repeats, start, cutoff, rise, level, closesAt}};
    }
}
