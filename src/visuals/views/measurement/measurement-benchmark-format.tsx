import type {MeasurementBenchmarkRange} from '../../../types/measurement-benchmarks.ts';

export const benchmarkUnit = {m: 'metre', min: 'minute', kg: 'kilogram', L: 'litre'} as const;
export const benchmarkRange = ({low, high}: Pick<MeasurementBenchmarkRange, 'low' | 'high'>, unit: string): string =>
    low === high ? `${low} ${unit}` : `${low}–${high} ${unit}`;
