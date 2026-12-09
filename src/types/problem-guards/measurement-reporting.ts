import type {MeasurementReportingLimitProblem, ReportingDecimal} from '../measurement-reporting-problems.ts';
import {isRecord, isSafeInteger} from './values.ts';

function isDecimal(value: unknown): value is ReportingDecimal {
    return isRecord(value) && isSafeInteger(value.coefficient) && value.coefficient >= 0
        && (value.places === 0 || value.places === 1 || value.places === 2 || value.places === 3);
}

export function isMeasurementReportingLimit(data: unknown): data is MeasurementReportingLimitProblem {
    if (!isRecord(data) || data.kind !== 'measurement-reporting-limit' || (data.unit !== 'kg' && data.unit !== '°C')
        || !isDecimal(data.reading) || !isDecimal(data.uncertainty) || !isDecimal(data.report) || !isRecord(data.candidates)) return false;
    const {reading, uncertainty, report, candidates} = data;
    const {lower, upper, finer, coarser} = candidates;
    if (!isDecimal(lower) || !isDecimal(upper) || !isDecimal(finer) || !isDecimal(coarser)) return false;
    const places = uncertainty.places;
    const lastDigit = reading.coefficient % 10;
    if ((places !== 1 && places !== 2) || uncertainty.coefficient <= 0 || uncertainty.coefficient >= 10
        || reading.places !== places + 1 || lastDigit === 0 || lastDigit === 5) return false;
    return lower.places === places && lower.coefficient === Math.floor(reading.coefficient / 10)
        && upper.places === places && upper.coefficient === lower.coefficient + 1
        && finer.places === reading.places && (finer.coefficient === lower.coefficient * 10 || finer.coefficient === upper.coefficient * 10)
        && coarser.places === places - 1 && coarser.coefficient === Math.floor((reading.coefficient + 50) / 100)
        && report.places === places && report.coefficient === (lastDigit < 5 ? lower.coefficient : upper.coefficient);
}
