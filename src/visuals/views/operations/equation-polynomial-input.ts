import type {PolynomialSide} from '../../../types/equation-method-problems.ts';

function coefficient(value: string | undefined) {
    return value === undefined || value === '' || value === '+' ? 1 : value === '-' ? -1 : Number(value);
}

/** Parse an entered expanded rule with numeric constants and one variable or spreadsheet cell. */
export function parsePolynomialInput(input: string, variable: 'x' | 'A2'): PolynomialSide | undefined {
    const formula = input.trim().replace(/\s/g, '').replaceAll('−', '-').replaceAll('²', '^2').toLowerCase();
    const text = variable === 'A2' ? formula.startsWith('=') && formula.slice(1) : formula.replace(/^y=/, '');
    if (!text || text.length > 100) return;
    const terms = text.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== text) return;
    const name = variable.toLowerCase(), number = '(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)';
    const variableTerm = new RegExp(`^([+-]?(?:${number})?)(\\*?)${name}(\\^2)?$`);
    const constantTerm = new RegExp(`^[+-]?${number}$`);
    let square = 0, slope = 0, intercept = 0;
    for (const term of terms) {
        const match = variableTerm.exec(term);
        if (match) {
            if (match[2] && !/[0-9]/.test(match[1]!)) return;
            const factor = coefficient(match[1]);
            if (match[3]) square += factor;
            else slope += factor;
        } else if (constantTerm.test(term)) intercept += Number(term);
        else return;
    }
    return [square, slope, intercept].every(value => Number.isFinite(value) && Math.abs(value) <= 1000)
        ? {square, slope, intercept} : undefined;
}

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
