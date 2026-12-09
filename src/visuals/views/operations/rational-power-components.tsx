import type {RealRationalPowerProblem, SignedRational} from '../../../types/problems.ts';
import type {ReactNode} from 'react';

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            math: {children?: ReactNode};
            mfrac: {children?: ReactNode};
            mi: {children?: ReactNode};
            mn: {children?: ReactNode};
            mo: {children?: ReactNode};
            mroot: {children?: ReactNode};
            mrow: {children?: ReactNode};
            msqrt: {children?: ReactNode};
            msup: {children?: ReactNode};
        }
    }
}

type Base = RealRationalPowerProblem['base'];

export function powerBase(base: Base): string {
    if (base.kind === 'variable') return base.symbol;
    return base.value < 0 ? `(${base.value})` : String(base.value);
}

export function powerDomain(base: Base): string {
    if (base.kind === 'number') return '';
    const sign = base.domain === 'nonnegative' ? '≥' : base.domain === 'positive' ? '>' : '<';
    return `Use real values with ${base.symbol} ${sign} 0.`;
}

export function ExponentFraction({value}: {value: Readonly<SignedRational>}) {
    return value.denominator === 1
        ? <mn>{value.numerator}</mn>
        : <mfrac><mn>{value.numerator}</mn><mn>{value.denominator}</mn></mfrac>;
}

export function BaseValue({base}: {base: string}) {
    if (base.startsWith('(')) return <mrow><mo>(</mo><mn>{base.slice(1, -1)}</mn><mo>)</mo></mrow>;
    if (/^\d+$/.test(base)) return <mn>{base}</mn>;
    return <mi>{base}</mi>;
}

export function Power({base, exponent}: {base: string; exponent: Readonly<SignedRational>}) {
    return <msup><BaseValue base={base} /><ExponentFraction value={exponent} /></msup>;
}

export function Radical({index, children}: {index: number; children: ReactNode}) {
    return index === 2 ? <msqrt>{children}</msqrt> : <mroot>{children}<mn>{index}</mn></mroot>;
}

export function RadicalPower({base, exponent}: {base: string; exponent: Readonly<SignedRational>}) {
    const magnitude = Math.abs(exponent.numerator);
    const root = <Radical index={exponent.denominator}>
        {magnitude === 1 ? <BaseValue base={base} /> : <msup><BaseValue base={base} /><mn>{magnitude}</mn></msup>}
    </Radical>;
    return exponent.numerator < 0 ? <mfrac><mn>1</mn>{root}</mfrac> : root;
}

export function RationalPowerCard({children}: {children: ReactNode}) {
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        {children}
    </main>;
}
