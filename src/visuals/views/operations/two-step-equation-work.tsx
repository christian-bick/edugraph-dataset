import type {ReactNode} from 'react';
import type {AlgebraicEquationProblem, AlgebraicScalar, EquationTransformation, ExactSymbolicExpressionNode} from '../../../types/problems.ts';
import {StatementRelation} from './algebra-statement-format.tsx';
import {ExactNumericExpression, exactNumericNotation, exactNumericValue} from './numerical-power-expression-format.tsx';

export type TwoStepEquationData = AlgebraicEquationProblem & {twoStep: NonNullable<AlgebraicEquationProblem['twoStep']>};

export const EquationWorkLine = ({children}: {children: ReactNode}) =>
    <div className="my-2 text-xl leading-relaxed" style={{overflowWrap: 'anywhere'}}>{children}</div>;

type InverseStep = Exclude<EquationTransformation, {kind: 'constant-comparison'}>;
const atom = (value: AlgebraicScalar) => value.numerator < 0 || value.denominator !== 1 ? `(${exactNumericValue(value)})` : exactNumericValue(value);

export function twoStepInverses(data: TwoStepEquationData): readonly [InverseStep, InverseStep] {
    const witness = data.solutionWitness;
    function inverse(step: EquationTransformation | undefined): InverseStep {
        if (!step || step.kind === 'constant-comparison') throw new Error('Expected two inverse transformations of the original equation.');
        return step;
    }
    return [inverse(data.twoStep.firstTransformation), inverse(witness.kind === 'isolated-variable' ? witness.transformations[0] : undefined)];
}

export function twoStepUndoInstruction(step: InverseStep): string {
    return step.kind === 'subtract-same-addend' ? `Subtract ${atom(step.operand)} from both sides.`
        : `Divide both sides by ${atom(step.divisor)}.`;
}

export function TwoStepEquationWork({data}: {data: TwoStepEquationData}) {
    return <ol className="space-y-3" data-role="two-step-equation-work">
        {twoStepInverses(data).map((step, index) => <li key={index} data-role="equation-inverse-step">
            <p>{twoStepUndoInstruction(step)}</p>
            <EquationWorkLine><StatementRelation statement={step.after} variable={data.variable} /></EquationWorkLine>
        </li>)}
    </ol>;
}

export function TwoStepOriginalCheck({data}: {data: TwoStepEquationData}) {
    const {binding, left, right, comparison} = data.twoStep.originalCheck;
    return <section className="border-t border-emerald-300 pt-3" data-role="two-step-original-check">
        <h2 className="font-semibold">Check in the original equation</h2>
        <p>Substitute <i>{data.variable.symbol}</i> = {exactNumericNotation(binding.notation)}.</p>
        <EquationWorkLine><ExactNumericExpression node={left.calculation.expression} /> = <ExactNumericExpression node={right.calculation.expression} /></EquationWorkLine>
        <p>{exactNumericValue(comparison.leftValue)} = {exactNumericValue(comparison.rightValue)}, so both sides agree.</p>
    </section>;
}

const ungroup = (node: ExactSymbolicExpressionNode): ExactSymbolicExpressionNode => node.kind === 'group' ? ungroup(node.expression) : node;

function storyInputs(data: TwoStepEquationData): readonly [string, string, string] {
    const outer = ungroup(data.twoStep.original.left);
    const total = ungroup(data.twoStep.original.right);
    if (outer.kind !== 'binary' || total.kind !== 'number') throw new Error('Expected the original equation for the situation.');
    const scaledFirst = data.twoStep.form === 'scaled-then-added';
    const inner = ungroup(scaledFirst ? outer.left : outer.right);
    if (inner.kind !== 'binary') throw new Error('Expected both operations in the original equation.');
    const scale = ungroup(scaledFirst ? inner.left : outer.left);
    const addend = ungroup(scaledFirst ? outer.right : inner.right);
    if (scale.kind !== 'number' || addend.kind !== 'number') throw new Error('Expected the exact quantities in the original equation.');
    return [exactNumericNotation(scale.notation), exactNumericNotation(addend.notation), exactNumericNotation(total.notation)];
}

export function twoStepQuantity(data: TwoStepEquationData): {meaning: string; unit: string} {
    if (data.twoStep.story?.kind === 'taxi-fare') return {meaning: 'the distance traveled', unit: 'miles'};
    if (data.twoStep.story?.kind === 'ticket-bundle') return {meaning: 'the base price of one ticket', unit: 'dollars'};
    throw new Error('Expected an equation with a known situation.');
}

export function TwoStepStory({data, ask = true}: {data: TwoStepEquationData; ask?: boolean}) {
    const [scale, addend, total] = storyInputs(data);
    const quantity = twoStepQuantity(data);
    return <div className="space-y-2" data-role="two-step-story">
        {data.twoStep.story?.kind === 'taxi-fare'
            ? <p>A taxi charges {scale} dollars per mile plus a flat fee of {addend} dollars. The total fare is {total} dollars.</p>
            : <p>A buyer buys {scale} tickets. Each ticket has the same base price plus a service fee of {addend} dollars. The total cost is {total} dollars.</p>}
        {ask && <p>Find {quantity.meaning} in {quantity.unit}.</p>}
    </div>;
}
