import type {ReactNode} from 'react';
import {compareSignedRationals} from '../../../types/problem-guards/signed-rational.ts';
import type {AlgebraicInequalityProblem, AlgebraicScalar} from '../../../types/problems.ts';
import {StatementRelation} from './algebra-statement-format.tsx';
import {exactNumericNotation, exactNumericValue} from './numerical-power-expression-format.tsx';

export type TwoStepInequalityData = AlgebraicInequalityProblem & {twoStep: NonNullable<AlgebraicInequalityProblem['twoStep']>};

export const InequalityWorkLine = ({children}: {children: ReactNode}) =>
    <div className="my-2 text-xl leading-relaxed" style={{overflowWrap: 'anywhere'}}>{children}</div>;

const atomic = (value: AlgebraicScalar) => value.numerator < 0 || value.denominator !== 1 ? `(${exactNumericValue(value)})` : exactNumericValue(value);
const strictDirection = (direction: 'less' | 'greater') => direction === 'less' ? 'strictly below' : 'strictly above';

export function twoStepInequalityQuantity(data: TwoStepInequalityData): {meaning: string; unit: string} {
    return data.twoStep.story.kind === 'relative-elevation' ? {meaning: 'the true elevation relative to sea level', unit: 'meters'}
        : {meaning: 'the total face value of the vouchers used', unit: 'dollars'};
}

export function TwoStepInequalityStory({data}: {data: TwoStepInequalityData}) {
    const {coefficient, offset, threshold, original, story} = data.twoStep;
    const p = exactNumericNotation(coefficient.notation);
    const q = exactNumericNotation(offset.notation);
    const r = exactNumericNotation(threshold.notation);
    const relation = strictDirection(original.operator);
    if (story.kind === 'relative-elevation') return <div className="space-y-2" data-role="two-step-inequality-story">
        <p>A sensor measures elevation in meters relative to sea level. To display a reading, it multiplies the true elevation by {p}, then adds {q} meters.</p>
        <p>The displayed reading must be {relation} {r} meters.</p>
    </div>;
    const domain = data.ambientDomain;
    if (domain.kind !== 'finite') throw new Error('Expected the finite values allowed by the voucher situation.');
    return <div className="space-y-2" data-role="two-step-inequality-story">
        <p>A ledger starts with a balance of {q} dollars. Each one-dollar voucher used changes the ledger balance by {p} dollars.
            {' '}The balance after using the vouchers must be {relation} {r} dollars.</p>
        <p>Vouchers are used whole. The possible total face values used are {domain.values.map(exactNumericValue).join(', ')} dollars.</p>
    </div>;
}

export function TwoStepInequalityWork({data}: {data: TwoStepInequalityData}) {
    const {original, afterOffset, coefficient, offset, reversesOperator} = data.twoStep;
    return <div className="space-y-3" data-role="two-step-inequality-work">
        <section><h2 className="font-semibold">Original inequality</h2>
            <InequalityWorkLine><StatementRelation statement={original} variable={data.variable} /></InequalityWorkLine>
        </section>
        <section data-role="inequality-remove-offset"><p>Subtract {atomic(offset.value)} from both sides.</p>
            <InequalityWorkLine><StatementRelation statement={afterOffset} variable={data.variable} /></InequalityWorkLine>
        </section>
        <section data-role="inequality-divide-scale"><p>Divide both sides by {atomic(coefficient.value)}. Dividing by a {reversesOperator
            ? 'negative number reverses the inequality.' : 'positive number keeps the inequality direction.'}</p>
            <InequalityWorkLine><StatementRelation statement={data.statement} variable={data.variable} /></InequalityWorkLine>
        </section>
    </div>;
}

function finiteSolution(data: TwoStepInequalityData): readonly AlgebraicScalar[] {
    const {ambientSolution, ambientDomain} = data;
    if (ambientDomain.kind !== 'finite') throw new Error('Expected a finite voucher domain.');
    if (ambientSolution.kind === 'all-domain') return ambientDomain.values;
    if (ambientSolution.kind === 'empty') return [];
    if (ambientSolution.kind === 'singleton') return [ambientSolution.value];
    if (ambientSolution.kind === 'finite') return ambientSolution.values;
    throw new Error('Expected the allowed finite voucher values.');
}

export function TwoStepInequalityMeaning({data}: {data: TwoStepInequalityData}) {
    const {bound, ambientDomain} = data;
    const boundary = exactNumericNotation(bound.notation);
    const quantity = twoStepInequalityQuantity(data);
    if (data.twoStep.story.kind === 'relative-elevation') return <div className="space-y-2" data-role="two-step-inequality-meaning">
        <p>True elevations {strictDirection(bound.direction)} {boundary} {quantity.unit} relative to sea level meet the condition.</p>
        <p>Exactly {boundary} {quantity.unit} is excluded because it gives a sensor reading equal to the threshold.</p>
    </div>;

    const values = finiteSolution(data);
    const attainable = ambientDomain.kind === 'finite' && ambientDomain.values.some(value => compareSignedRationals(value, bound.value) === 0);
    return <div className="space-y-2" data-role="two-step-inequality-meaning">
        <p>The face value used must be {strictDirection(bound.direction)} {boundary} dollars and come from whole one-dollar vouchers.</p>
        <p data-role="allowable-voucher-values">{values.length > 0 ? <>Allowed total face values: {values.map(exactNumericValue).join(', ')} dollars.</>
            : 'No available voucher total meets the condition.'}</p>
        <p>{attainable ? `Exactly ${boundary} dollars gives equality at the threshold, so it is excluded.`
            : `The boundary ${boundary} dollars is excluded by the strict inequality and is not one of the available voucher totals.`}</p>
    </div>;
}
