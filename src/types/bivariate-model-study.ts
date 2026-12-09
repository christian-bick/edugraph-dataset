import type {BivariateModelObservationProblem, FunctionPoint} from './functions-and-bivariate-statistics.ts';
import type {GrowthModelProblem} from './growth-model-problems.ts';

export type BivariateStudyProfile = 'compare-families' | 'fit-affine' | 'fit-exponential' | 'predict-exponential' | 'correlation';
export type LinearSummary = {meanX: number; meanY: number; xx: number; yy: number; xy: number; slope: number; intercept: number; r: number};
export interface BivariateModelStudy {
    profile: BivariateStudyProfile;
    selected: 'observations' | 'curvedComparison';
    comparison: 'exponential' | 'turning';
    linear: LinearSummary;
    exponential?: GrowthModelProblem['exponential'];
    query: number;
}

/** Least squares and Pearson's r use the same centered cross-products, including repeated rows. */
export function linearSummary(points: readonly FunctionPoint[]): LinearSummary {
    const meanX = points.reduce((n, p) => n + p.x, 0) / points.length;
    const meanY = points.reduce((n, p) => n + p.y, 0) / points.length;
    let xx = 0, yy = 0, xy = 0;
    for (const {x, y} of points) {
        xx += (x - meanX) ** 2;
        yy += (y - meanY) ** 2;
        xy += (x - meanX) * (y - meanY);
    }
    if (!(xx > 0) || !(yy > 0)) throw new Error('Both paired measurements need positive variance.');
    const slope = xy / xx;
    return {meanX, meanY, xx, yy, xy, slope, intercept: meanY - slope * meanX, r: xy / Math.sqrt(xx * yy)};
}

export function validModelStudy(data: BivariateModelObservationProblem): boolean {
    const study = data.study;
    if (!study) return ['paired', 'linear-model', 'prediction', 'parameters'].includes(data.profile);
    if (study.profile !== data.profile || !['observations', 'curvedComparison'].includes(study.selected)
        || !['turning', 'exponential'].includes(study.comparison) || !Number.isInteger(study.query) || !study.linear) return false;
    if (new Set(data[study.selected].map(p => p.x)).size < 2 || new Set(data[study.selected].map(p => p.y)).size < 2) return false;
    const summary = linearSummary(data[study.selected]);
    if (!(Object.keys(summary) as (keyof LinearSummary)[]).every(k => Math.abs(study.linear[k] - summary[k]) < 1e-8)) return false;
    const exponentialTarget = study.profile === 'fit-exponential' || study.profile === 'predict-exponential';
    if (exponentialTarget && (study.comparison !== 'exponential' || study.selected !== 'curvedComparison')) return false;
    if ((study.profile === 'fit-affine' || study.profile === 'compare-families') && study.selected !== 'observations') return false;
    if (study.comparison !== 'exponential') return !study.exponential;
    const e = study.exponential;
    if (!e || !(e.initial > 0) || !(e.factor > 0) || e.factor === 1 || e.percent !== (e.factor - 1) * 100) return false;
    return data.curvedComparison.slice(0, 2).every(p => p.y === e.initial * e.factor ** p.x);
}
