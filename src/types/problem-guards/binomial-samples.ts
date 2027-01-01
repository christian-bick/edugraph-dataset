import {type BinomialSampleCounts, type BinomialSampleProblem, normalInterval95, type NormalPrecisionSample} from '../binomial-samples.ts';
import {isRecord} from './values.ts';

const validContext = (value: unknown) => value === 'inspection' || value === 'game' || value === 'germination';

function integers(value: unknown): value is BinomialSampleCounts {
    return isRecord(value) && typeof value.trials === 'number' && Number.isSafeInteger(value.trials) &&
        value.trials >= 20 && value.trials <= 240 && typeof value.hits === 'number' && Number.isSafeInteger(value.hits) &&
        value.hits >= 0 && value.hits <= value.trials;
}

function precision(value: unknown): value is NormalPrecisionSample {
    if (!isRecord(value)) return false;
    const {interval} = value;
    if (!integers(value) || value.hits < 10 || value.trials - value.hits < 10 ||
        1000 * value.hits % value.trials !== 0 || !Array.isArray(interval) || interval.length !== 2) return false;
    const [lower, upper] = normalInterval95(value);
    return lower > 0 && upper < 1000 && interval[0] === lower && interval[1] === upper;
}

export function isBinomialSampleProblem(value: unknown): value is BinomialSampleProblem {
    if (!isRecord(value) || value.kind !== 'binomial-samples' || !validContext(value.context)) return false;
    if (value.relation === 'estimate') return integers(value.sample);
    if (value.relation !== 'precision' || value.confidence !== 95 || !Array.isArray(value.samples) || value.samples.length !== 2) return false;
    const [small, large] = value.samples;
    return precision(small) && precision(large) && small.trials < large.trials && small.hits * large.trials === large.hits * small.trials &&
        small.interval[1] - small.interval[0] > large.interval[1] - large.interval[0];
}
