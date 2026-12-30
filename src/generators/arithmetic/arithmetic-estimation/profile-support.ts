import type {CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import type {ArithmeticOperation} from '../../../types/problems.ts';

type WidthsByOperation = Partial<Record<ArithmeticOperation, readonly (readonly [smallest: number, largest: number])[]>>;
interface RangeSupport {
    ranges: ReadonlyArray<readonly [min: number, max: number]>;
    withZero?: WidthsByOperation;
    withoutZero?: WidthsByOperation;
}

/** Correlated input widths with an exact witness in the canonical construction domain.
 * The exhaustive profile proof keeps matching independent of enumerating millions of proposals. */
const rangeSupport: readonly RangeSupport[] = [
    {ranges: [[0, 10]], withZero: {addition: [[1, 1]], subtraction: [[1, 1], [1, 2]],
        multiplication: [[1, 1], [1, 2]], division: [[1, 2]]}},
    {ranges: [[0, 20]], withZero: {addition: [[1, 1], [1, 2]], subtraction: [[1, 1], [1, 2], [2, 2]],
        multiplication: [[1, 1], [1, 2]], division: [[1, 2]]}, withoutZero: {subtraction: [[2, 2]]}},
    {ranges: [[5, 20]], withoutZero: {addition: [[1, 1], [1, 2]], subtraction: [[1, 2], [2, 2]]}},
    {ranges: [[0, 100]], withZero: {addition: [[2, 2]], subtraction: [[2, 2], [2, 3]], division: [[2, 2]]},
        withoutZero: {division: [[2, 2]]}},
    {ranges: [[5, 100]], withoutZero: {addition: [[2, 2]], subtraction: [[2, 2], [2, 3]], division: [[2, 2]]}},
    {ranges: [[10, 100], [20, 100]], withoutZero: {addition: [[2, 2]], subtraction: [[2, 2], [2, 3]]}},
    {ranges: [[20, 120]], withoutZero: {addition: [[2, 2]], subtraction: [[2, 3]]}},
    {ranges: [[0, 120], [0, 1000]], withZero: {subtraction: [[2, 3], [3, 3]], division: [[2, 3]]}},
    {ranges: [[5, 120], [5, 1000]], withoutZero: {subtraction: [[2, 3], [3, 3]], division: [[2, 3]]}},
    {ranges: [[10, 120]], withoutZero: {addition: [[2, 2], [2, 3]],
        subtraction: [[2, 2], [2, 3], [3, 3]], division: [[2, 3]]}},
    {ranges: [[10, 1000], [20, 1000]], withoutZero: {addition: [[2, 2], [2, 3]],
        subtraction: [[2, 3], [2, 4], [3, 3]], multiplication: [[2, 2]], division: [[2, 3]]}},
    {ranges: [[100, 1000], [120, 1000]], withoutZero: {addition: [[3, 3]], subtraction: [[3, 3], [3, 4]]}}
];

const supportByRange = new Map(rangeSupport.flatMap(support => support.ranges.map(([min, max]) =>
    [`${min}:${max}`, support] as const)));

export function hasEstimationRangeSupport({min, max}: CanonicalNumericRange): boolean {
    return supportByRange.has(`${min}:${max}`);
}

/** Missing ranges let callers retain the original domain check for direct requests. */
export function estimationWidthPairs(
    operation: ArithmeticOperation,
    zero: boolean,
    {min, max}: CanonicalNumericRange
) {
    const support = supportByRange.get(`${min}:${max}`);
    if (!support) return undefined;
    return (zero ? support.withZero : support.withoutZero)?.[operation] ?? [];
}
export function estimationSupportedWidths(operation: ArithmeticOperation, zero: boolean, range: CanonicalNumericRange) {
    const pairs = estimationWidthPairs(operation, zero, range);
    return pairs && [...new Set(pairs.map(([smallest]) => smallest))];
}
