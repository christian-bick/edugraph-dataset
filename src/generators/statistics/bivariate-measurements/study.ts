import {random} from '../../../lib/random.ts';
import {linearSummary, type BivariateStudyProfile} from '../../../types/bivariate-model-study.ts';
import type {BivariateModelObservationProblem} from '../../../types/problems.ts';
import {drawBivariateMeasurement} from '../bivariate-measurement-draw.ts';

export function drawModelStudy(profile: BivariateStudyProfile): BivariateModelObservationProblem {
    const base = drawBivariateMeasurement('linear-model');
    const useExponential = profile === 'fit-exponential' || profile === 'predict-exponential' || (profile === 'compare-families' && random() < 0.5);
    const factor = random() < 0.5 ? 2 : 0.5, initial = (factor === 2 ? 0.125 : 64) * (1 + Math.floor(random() * 3));
    const exponential = {initial, factor, percent: 100 * (factor - 1)};
    let curvedComparison = useExponential ? base.observations.map(({x}, i) => {
        const predicted = initial * factor ** x, noise = ([0, 0, 1, -1, 0, 1, -1, 0] as const)[i] ?? 0;
        return {x, y: predicted + (predicted >= 2 ? noise : 0)};
    }) : base.curvedComparison;
    const selected = profile === 'fit-exponential' || profile === 'predict-exponential' || (profile === 'correlation' && random() < 0.35)
        ? 'curvedComparison' : 'observations';
    if (profile === 'correlation' && selected === 'curvedComparison') {
        const tilt = Math.floor(random() * 3) - 1;
        // A small linear term gives either sign of weak correlation while preserving the turning pattern.
        const center = (curvedComparison[0]!.x + curvedComparison.at(-1)!.x) / 2;
        curvedComparison = curvedComparison.map(({x, y}) => ({x, y: y + tilt * (x - center)}));
    }
    const linear = linearSummary(selected === 'observations' ? base.observations : curvedComparison);
    const query = 3 + Math.floor(random() * 4);
    return {...base, profile, input: {name: 'Time after monitoring began', unit: 'days'}, output: {name: 'Culture biomass', unit: 'mg'},
        curvedComparison, study: {profile, selected, comparison: useExponential ? 'exponential' : 'turning',
            linear, ...(useExponential ? {exponential} : {}), query}};
}
