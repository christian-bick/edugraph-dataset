import {Area} from 'edugraph-ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {FractionBenchmarkRational} from '../../../types/problems.ts';
import {benchmarkFrames, fromQuarterTick, type BenchmarkFrame, type BenchmarkModel} from './domain.ts';

const models: readonly BenchmarkModel[] = ['bounds-only', 'nearest-quarter'];
const operations = ['addition', 'subtraction'] as const;

const written = ({numerator, denominator}: FractionBenchmarkRational): RequiredNumberQuantity =>
    denominator === 1 ? {form: 'integer', value: numerator} : {form: 'fraction', numerator, denominator};

/** The learner combines the two given fractions. Their bounds and the requested
 * result are assessed values; other printed axis ticks are coordinate guides. */
export function benchmarkNumberLabels(frame: BenchmarkFrame, model: BenchmarkModel) {
    const {first, second, resultBounds, approximation} = frame;
    const operands = [written(first.value), written(second.value)];
    const brackets = [first.lowerTick, first.upperTick, second.lowerTick, second.upperTick];
    const quantities = [...operands, written(fromQuarterTick(2)), ...brackets.map(tick => written(fromQuarterTick(tick))),
        written(resultBounds.lower), written(resultBounds.upper)];
    if (model === 'nearest-quarter') quantities.push(written(fromQuarterTick(approximation.firstTick)),
        written(fromQuarterTick(approximation.secondTick)), written(approximation.estimatedResult));
    else quantities.push(written(frame.candidate.value));
    return requiredNumberLabels(quantities, [operands]);
}

export const benchmarkProfiles = operations.flatMap(operation => models.flatMap(model => {
    const frames = benchmarkFrames[operation];
    const total = frames.reduce((sum, frame) => sum + frame.units, 0);
    const groups = new Map<string, {labels: string[]; indices: number[]; units: number; commonDenominator: boolean; related: boolean}>();
    frames.forEach((frame, index) => {
        const {first, second} = frame;
        const commonDenominator = first.value.denominator === second.value.denominator;
        const related = commonDenominator || first.value.numerator === second.value.numerator;
        const labels = [operation === 'addition' ? Area.Addition : Area.Subtraction,
            ...(model === 'nearest-quarter' ? [Area.NumericApproximation] : []), ...benchmarkNumberLabels(frame, model)];
        const key = JSON.stringify(labels);
        const group = groups.get(key) ?? {labels, indices: [], units: 0, commonDenominator, related};
        group.indices.push(index);
        group.units += frame.units;
        groups.set(key, group);
    });
    return [...groups.values()].map(({labels, indices, units, commonDenominator, related}, groupIndex) => ({
        labels, indices, commonDenominator, related, mass: units / total, value: {operation, approximationModel: model, groupIndex}
    }));
}));
