import {type BernoulliCountParameters, type BinomialCountProblem, normalCountAdequacy} from '../binomial-counts.ts';
import {isRecord} from './values.ts';

function integer(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function isProbability(value: unknown): value is BernoulliCountParameters['probability'] {
    return Array.isArray(value) && value.length === 2 && integer(value[1], 2, 5) && integer(value[0], 1, value[1] - 1);
}

function isModel(value: unknown): value is BernoulliCountParameters {
    return isRecord(value) && integer(value.trials, 1, 24) && isProbability(value.probability);
}

export function isBinomialCountProblem(value: unknown): value is BinomialCountProblem {
    if (!isRecord(value) || value.kind !== 'binomial-counts' || !isModel(value.model)) return false;
    const {model} = value;
    switch (value.relation) {
        case 'model': {
            const comparison = value.comparison;
            if (!isRecord(comparison)) return false;
            if (comparison.failure === 'fixed-count' || comparison.failure === 'independence') return true;
            if (comparison.failure !== 'constant-probability' || !isProbability(comparison.nextProbability)) return false;
            const [a, b] = model.probability;
            const [c, d] = comparison.nextProbability;
            return a * d !== b * c;
        }
        case 'mass': return integer(value.count, 0, model.trials);
        case 'cumulative': return integer(value.count, 0, model.trials - 1);
        case 'moments': return integer(value.observed, 0, model.trials);
        case 'normal':
            return value.minimumExpected === 5 && isModel(value.skewedModel) && value.skewedModel.trials === model.trials &&
                normalCountAdequacy(model, value.minimumExpected) && !normalCountAdequacy(value.skewedModel, value.minimumExpected);
        default: return false;
    }
}
