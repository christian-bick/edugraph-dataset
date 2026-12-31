import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {propertyShortcutEvidence} from '../../../types/arithmetic-property-shortcuts.ts';
import type {ArithmeticPropertyProblem} from '../../../types/problems.ts';
import type {CanonicalTripleConfig, TripleWidths} from '../canonical-triple-sampling.ts';

type StrategicPropertyConfig = CanonicalTripleConfig & {operandWidths: TripleWidths};
type PropertyLaw = ArithmeticPropertyProblem['propertyLaw'];
type PropertyOperation = ArithmeticPropertyProblem['operation'];

export function usesStrategicPropertyDomain(config: CanonicalTripleConfig): config is StrategicPropertyConfig {
    return config.range.max === 100 && config.operandWidths !== undefined && config.operandWidths.largest <= 2
        && !config.requireZero && !config.requireMultipleOf10;
}

const domains = new Map<string, readonly ArithmeticPropertyProblem[]>();
const digitWidth = (value: number) => String(value).length;

/** Enumerate the finite through-100 slice, retaining the exact original range and width witnesses. */
export function strategicPropertyDomain(
    config: StrategicPropertyConfig, propertyLaw: PropertyLaw, operation: PropertyOperation
): readonly ArithmeticPropertyProblem[] {
    const {range, operandWidths} = config;
    const key = JSON.stringify([operation, propertyLaw, range, operandWidths]);
    const cached = domains.get(key);
    if (cached) return cached;

    const rows: ArithmeticPropertyProblem[] = [];
    const minimum = Math.max(operation === 'multiplication' ? 2 : 1, range.min);
    const maxFirst = propertyLaw === 'distributive' ? 9 : range.max;
    for (let num1 = minimum; num1 <= maxFirst; num1++) {
        for (let num2 = minimum; num2 <= range.max; num2++) {
            const maxThird = propertyLaw === 'distributive' ? Math.floor(range.max / num1) - num2
                : operation === 'addition' ? range.max - num1 - num2 : Math.floor(range.max / (num1 * num2));
            for (let num3 = minimum; num3 <= maxThird; num3++) {
                if (propertyLaw === 'commutative' && (num1 === num2 || num1 === num3)) continue;
                const widths = [digitWidth(num1), digitWidth(num2), digitWidth(num3)];
                if (Math.min(...widths) !== operandWidths.smallest || Math.max(...widths) !== operandWidths.largest) continue;
                const data: ArithmeticPropertyProblem = propertyLaw === 'distributive'
                    ? {
                        num1, num2, num3, operation: 'multiplication', propertyLaw,
                        answer: num1 * (num2 + num3), combinedFactor: num2 + num3,
                        partialProducts: [num1 * num2, num1 * num3]
                    }
                    : {num1, num2, num3, operation, propertyLaw,
                        answer: operation === 'addition' ? num1 + num2 + num3 : num1 * num2 * num3};
                if (hasCanonicalRangeWitness([num1, num2, num3, data.answer], range) && propertyShortcutEvidence(data)) {
                    rows.push(data);
                }
            }
        }
    }
    domains.set(key, rows);
    return rows;
}

export function sampleStrategicProperty(config: StrategicPropertyConfig, original: ArithmeticPropertyProblem): ArithmeticPropertyProblem {
    const rows = strategicPropertyDomain(config, original.propertyLaw, original.operation);
    if (!rows.length) {
        throw new GeneratorValidationError('arithmetic-property-relations', 'The selected through-100 profile has no strategic property witnesses.');
    }
    return structuredClone(rows[Math.floor(random() * rows.length)]!);
}
