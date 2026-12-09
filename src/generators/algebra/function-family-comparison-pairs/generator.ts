import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {
    ComparisonProperty,
    ComparisonStudy,
    ComparisonRule
} from '../../../types/function-family-comparison-problems.ts';
import {evaluateFeatureRule} from '../../../types/function-feature-graph-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionFamilyComparisonProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {
    FunctionFamilyComparisonPairsGeneratorSchema,
    type FunctionFamilyComparisonPairsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'function-family-comparison-pairs';

function rule(property: ComparisonProperty, second: boolean): ComparisonRule {
    const h = second ? pick([1, 2]) : pick([-2, -1]),
        k = pick([-2, 0, 2, 3]);
    switch (property) {
        case 'maximum':
            return {family: second ? pick(['quadratic', 'absolute'] as const) : 'quadratic', sign: -1, h, k};
        case 'zeros':
            return {
                family: 'cubic',
                roots: pick([
                    [h, h, h],
                    [h - 1, h, h],
                    [h - 1, h, h + 1]
                ] as const)
            };
        case 'monotonicity':
            return second && pick([true, false])
                ? {family: 'linear', slope: pick([-2, -1, 1, 2]), zero: h}
                : {family: 'exponential', h, k, base: pick([0.5, 2] as const)};
        case 'asymptotes':
            return {family: 'reciprocal', h, k, multiplier: pick([-4, -2, 2, 4])};
        case 'period':
            return {family: 'cosine', h, k, amplitude: pick([1, 2]), period: pick([2, 4, 6])};
        default:
            throw new GeneratorValidationError(generatorId, 'Choose a supported property comparison.');
    }
}
function evaluate(r: ComparisonRule, x: number): number | null {
    switch (r.family) {
        case 'cubic':
            return r.roots.reduce((product, z) => product * (x - z), 1);
        case 'reciprocal':
            return x === r.h ? null : r.k + r.multiplier / (x - r.h);
        case 'cosine':
            return r.k + r.amplitude * Math.cos((2 * Math.PI * (x - r.h)) / r.period);
        default:
            return evaluateFeatureRule(r, x);
    }
}
function evidence(r: ComparisonRule): {value: number; tableX: number[]; markedX: number[]} {
    switch (r.family) {
        case 'quadratic':
        case 'absolute':
            return {value: r.k, tableX: [r.h - 2, r.h - 1, r.h, r.h + 1, r.h + 2], markedX: [r.h]};
        case 'cubic':
            return {value: new Set(r.roots).size, tableX: [-3, -2, -1, 0, 1, 2, 3], markedX: [...new Set(r.roots)]};
        case 'exponential':
            return {value: r.base === 2 ? 1 : -1, tableX: [r.h - 1, r.h, r.h + 1], markedX: [r.h, r.h + 1]};
        case 'linear':
            return {value: Math.sign(r.slope), tableX: [r.zero - 1, r.zero, r.zero + 1], markedX: [r.zero, r.zero + 1]};
        case 'reciprocal':
            return {value: r.k, tableX: [r.h - 2, r.h - 1, r.h, r.h + 1, r.h + 2], markedX: []};
        case 'cosine':
            return {value: r.period, tableX: [r.h, r.h + r.period / 2, r.h + r.period], markedX: [r.h, r.h + r.period]};
    }
}
function study(r: ComparisonRule): ComparisonStudy {
    const {value, tableX, markedX} = evidence(r);
    const left = -8,
        right = 8,
        bottom = -8,
        top = 8;
    const intervals =
        r.family === 'reciprocal'
            ? [
                  [left, r.h - 1 / 16],
                  [r.h + 1 / 16, right]
              ]
            : [[left, right]];
    const curves = intervals.map(([start, end]) =>
        Array.from({length: 193}, (_, i) => {
            const x = start! + ((end! - start!) * i) / 192;
            return {x, y: evaluate(r, x)!};
        })
    );
    return {
        rule: r,
        value,
        table: tableX.map(x => ({x, y: evaluate(r, x)})),
        graph: {window: [left, right, bottom, top], curves, marks: markedX.map(x => ({x, y: evaluate(r, x)!}))}
    };
}
export class FunctionFamilyComparisonPairsGenerator implements ProblemGenerator<FunctionFamilyComparisonProblem, Config> {
    type = 'arithmetic' as const;
    schema = FunctionFamilyComparisonPairsGeneratorSchema;
    generate(config: Config): ProblemStub<FunctionFamilyComparisonProblem> {
        validateConfigFields(generatorId, config, ['property']);
        const property = config.property!;
        return {
            data: {
                kind: 'function-family-comparison-pairs',
                property,
                studies: [study(rule(property, false)), study(rule(property, true))]
            }
        };
    }
}
export default new FunctionFamilyComparisonPairsGenerator();
