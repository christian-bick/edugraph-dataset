import {signedAffineContexts, type SignedAffineContext, type SignedAffineQuantityProblem} from '../../../types/functions-and-bivariate-statistics.ts';

const situations = {
    temperature: {
        description: 'A weather station tracks the air temperature y in degrees Celsius.',
        quantity: 'air temperature',
        reference: '0 °C',
        positive: 'above',
        negative: 'below',
        zero: 'at'
    },
    elevation: {
        description: 'A lift’s signed height y is measured in meters relative to a marker.',
        quantity: 'height',
        reference: 'the marker',
        positive: 'above',
        negative: 'below',
        zero: 'level with'
    },
    position: {
        description: 'A cart is monitored along a straight track. Its signed position y is measured in meters relative to a checkpoint.',
        quantity: 'position',
        reference: 'the checkpoint',
        positive: 'past',
        negative: 'before',
        zero: 'at'
    }
} as const;

export function affineContextFor(data: SignedAffineQuantityProblem): SignedAffineContext | undefined {
    return (Object.keys(signedAffineContexts) as SignedAffineContext[]).find(context => {
        const {input, output} = signedAffineContexts[context];
        return data.input.name === input.name && data.input.unit === input.unit
            && data.output.name === output.name && data.output.unit === output.unit;
    });
}

export function signedValue(value: number, unit: string, context: SignedAffineContext) {
    const {reference, zero, positive, negative} = situations[context];
    if (value === 0) return `${zero} ${reference}`;
    return `${quantityWithUnit(Math.abs(value), unit)} ${value < 0 ? negative : positive} ${reference}`;
}

export function quantityWithUnit(value: number, unit: string) {
    return `${affineNumber(value)} ${Math.abs(value) === 1 && unit.endsWith('s') ? unit.slice(0, -1) : unit}`;
}

export function contextQuantity(context: SignedAffineContext) {
    return situations[context].quantity;
}

export function AffineContextDescription({data, context, upper}: {
    data: SignedAffineQuantityProblem; context: SignedAffineContext; upper: number;
}) {
    const {description, reference, positive, negative} = situations[context];
    return <p>{description} Positive and negative values mean {positive} and {negative} {reference}, respectively.
        The variable x is elapsed time in {data.input.unit}. The model applies for 0 ≤ x ≤ {upper}.</p>;
}

export function affineNumber(value: number) {
    return value < 0 ? `−${-value}` : String(value);
}

export function affineOperand(value: number) {
    return value < 0 ? `(${affineNumber(value)})` : affineNumber(value);
}

export function affineConstant(value: number) {
    return value < 0 ? ` − ${-value}` : ` + ${value}`;
}

export function AffineRuleLine({slope, intercept, mark = false}: {slope: number; intercept: number; mark?: boolean}) {
    return <p className="font-mono text-xl" aria-label="Affine rule">
        y = <span className={mark ? 'rounded bg-teal-100 text-teal-950' : undefined}>{affineNumber(slope)}</span>x
        <span className={mark ? 'rounded bg-amber-100 text-amber-950' : undefined}>{affineConstant(intercept)}</span>
    </p>;
}

export function AffineSubstitution({data, input}: {data: SignedAffineQuantityProblem; input: number}) {
    const {slope, intercept} = data.relation;
    const product = slope * input;
    return <p className="font-mono">
        y = {affineNumber(slope)} × {input}{affineConstant(intercept)} = {affineNumber(product)}{affineConstant(intercept)}
        {' = '}{affineNumber(product + intercept)}
    </p>;
}
