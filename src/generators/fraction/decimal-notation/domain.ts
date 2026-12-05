export type DecimalNumeratorGroup = 'all' | 'unit' | 'non-unit';

export const decimalNumerators = (denominator: number, group: DecimalNumeratorGroup) =>
    Array.from({length: denominator - 1}, (_, i) => i + 1).filter(n =>
        (denominator === 10 || n % 10 !== 0) && (group === 'all' || (group === 'unit' ? n === 1 : n > 1)));
