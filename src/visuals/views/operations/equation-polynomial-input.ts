import type {PolynomialSide} from '../../../types/equation-method-problems.ts';

export function polynomialInputText(side: PolynomialSide, variable: 'x' | 'A2'): string {
    return (variable === 'A2' ? '=' : '') + polynomialText(side, variable, true);
}

export function polynomialText({square, slope, intercept}: PolynomialSide, variable = 'x', input = false): string {
    const factors = [[square, variable + (input ? '^2' : '²')], [slope, variable], [intercept, '']] as const;
    return factors.filter(([value]) => value !== 0).map(([value, tail], index) => {
        const signs = value < 0 ? (input ? '-' : '−') : '+';
        const showSign = index > 0 || value < 0;
        const sign = showSign ? input || index === 0 ? signs : ` ${signs} ` : '';
        const magnitude = tail && Math.abs(value) === 1 ? '' : String(Math.abs(value));
        return sign + magnitude + (input && magnitude && tail ? '*' : '') + tail;
    }).join('') || '0';
}
