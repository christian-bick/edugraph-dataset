import {AbstractProblem, ProblemGenerator, ProblemStub} from "../../types/ml-engine.ts";
import {OrderingProblem} from "../../types/problems.ts";
import {random} from "../../lib/random.ts";
import {OrderingGeneratorConfig, OrderingGeneratorSchema} from "./spec.ts";
import {validateConfigFields} from "../../lib/errors.ts";
import {CANONICAL_RANGE_THRESHOLDS} from "../../lib/canonical-numeric-range.ts";

function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function randomInteger(minimum: number, maximum: number): number {
    return minimum + Math.floor(random() * (maximum - minimum + 1));
}

/** Use disjoint bands for mixed widths and a neighboring pair for close comparisons. */
function numbersThroughMillion(minimum: number, config: OrderingGeneratorConfig): number[] {
    const maximum = 1_000_000;
    const smallCeiling = CANONICAL_RANGE_THRESHOLDS.find(bound => bound > minimum)! - 1;
    const pairStart = random() < 0.25 ? maximum - 1 : randomInteger(100_001, maximum - 1);
    const numbers = [randomInteger(minimum, smallCeiling), pairStart, pairStart + 1];
    if (config.requireZero) numbers.push(0);
    if (config.requireNegative) numbers.push(-randomInteger(minimum, maximum));
    if (numbers.length < 5) numbers.push(randomInteger(100, 999));
    if (numbers.length < 5) numbers.push(randomInteger(1_000, 100_000));
    return numbers.sort((left, right) => left - right);
}

export class OrderingGenerator implements ProblemGenerator<OrderingProblem, OrderingGeneratorConfig> {
    type: AbstractProblem['type'] = 'ordering';
    schema = OrderingGeneratorSchema;

    generate(config: OrderingGeneratorConfig): ProblemStub<OrderingProblem> | null {
        validateConfigFields('ordering', config, ['range', 'requireNegative', 'requireZero']);
        const resolvedRange = config.range!;
        const minMagnitude = Math.max(1, Math.ceil(resolvedRange.min));
        const maxMagnitude = Math.floor(resolvedRange.max);
        if (resolvedRange.min > resolvedRange.max || maxMagnitude < minMagnitude) return null;
        if (maxMagnitude === 1_000_000 && minMagnitude <= 99) {
            if (config.requireZero && resolvedRange.min > 0) return null;
            return {data: {numbers: numbersThroughMillion(minMagnitude, config)}};
        }

        const magnitudes = Array.from(
            {length: maxMagnitude - minMagnitude + 1},
            (_, index) => minMagnitude + index
        );
        const pool = [
            ...magnitudes,
            ...(config.requireNegative ? magnitudes.map(value => -value) : []),
            ...(config.requireZero ? [0] : [])
        ];
        if (pool.length < 5) return null;

        const required = new Set<number>();
        if (config.requireZero) required.add(0);
        if (config.requireNegative) {
            const magnitude = magnitudes[Math.floor(random() * magnitudes.length)];
            required.add(-magnitude);
        }

        const remaining = shuffleArray(pool.filter(value => !required.has(value)));
        const selectedNumbers = [
            ...required,
            ...remaining.slice(0, 5 - required.size)
        ].sort((left, right) => left - right);

        return {
            data: {
                numbers: selectedNumbers
            }
        };
    }
}
