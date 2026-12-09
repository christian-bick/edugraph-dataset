import type {AffineEquationExpression, AffineEquationReduction, AffineEquationSyntax, SingleVariableAffineProblem} from '../../../types/equations-and-slope.ts';
import {ExactNumericExpression, exactNumericValue} from './numerical-power-expression-format.tsx';

const outcomes = {
    one: 'exactly one solution',
    none: 'no solution',
    all: 'infinitely many solutions'
};

function expression(value: AffineEquationExpression): string {
    switch (value.kind) {
        case 'constant': return exactNumericValue(value.coefficient);
        case 'variable': {
            const {numerator, denominator} = value.coefficient;
            if (numerator === denominator) return 'x';
            if (numerator === -denominator) return '−x';
            return denominator === 1 ? `${numerator}x` : `(${numerator}/${denominator})x`;
        }
        case 'product': return `${exactNumericValue(value.factor)}(${expression(value.expression)})`;
        case 'sum': return value.terms.map(expression).join(' + ').replaceAll(' + -', ' − ').replaceAll(' + −', ' − ');
    }
}

const line = (value: AffineEquationSyntax) => `${expression(value.left)} = ${expression(value.right)}`;

function stepText(step: AffineEquationReduction): string {
    const operand = step.operand && exactNumericValue(step.operand);
    switch (step.kind) {
        case 'distribute': return 'Distribute the outside factor';
        case 'collect': return 'Collect like terms on the left';
        case 'subtract-variable-term': return `Subtract (${operand})x from both sides`;
        case 'subtract-constant': return `Subtract (${operand}) from both sides`;
        case 'divide-by-coefficient': return `Divide both sides by ${operand}`;
    }
}

export {line as affineEquationLine, stepText as affineStepOperation};

export function SingleVariableAffineExercise({data, solved}: {data: SingleVariableAffineProblem; solved: boolean}) {
    const construction = data.profile === 'construct';
    const classify = data.profile === 'classify';
    const title = construction ? 'Construct a linear equation' : classify ? 'Classify the solution set' : 'Solve the linear equation';
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-900">
        <h1 className="text-xl font-semibold">{title}</h1>
        {construction ? <p>
            Write a linear equation in one variable with <strong>{outcomes[data.solution.kind]}</strong>.
            {data.shape === 'both' && ' Put a composite expression on both sides of the equation.'}
            {' '}Show why your equation has the required solutions over the real numbers.
        </p> : <>
            <p className="rounded-lg border border-slate-200 bg-white p-3 font-mono text-lg" data-role="given-equation">{line(data.equation)}</p>
            <p>{classify
                ? 'Transform the equation into successively simpler equivalent forms. Decide whether it has one solution, no solution, or infinitely many solutions.'
                : 'Solve for x. Show any distribution or collection of like terms that is needed, then check your answer in the original equation.'}</p>
        </>}
        {solved && <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="solution">
            {construction && <p>One example is <strong className="font-mono">{line(data.equation)}</strong>.</p>}
            <ol className="space-y-1">
                {data.reductions.map((step, index) => <li key={index}>
                    {stepText(step)}. <strong className="font-mono">{line(step.equation)}</strong>
                </li>)}
            </ol>
            {data.solution.kind === 'one' && data.substitution ? data.profile === 'solve' ? <>
                <p>There is one solution, <strong>x = {exactNumericValue(data.solution.value)}</strong>.</p>
                <div className="space-y-1 border-t border-emerald-300 pt-2" data-role="original-equation-check">
                    <p className="font-semibold">Check in the original equation</p>
                    <p className="break-words font-mono">
                        <ExactNumericExpression node={data.substitution.left.calculation.expression} /> = <ExactNumericExpression node={data.substitution.right.calculation.expression} />
                    </p>
                    <p>{exactNumericValue(data.substitution.comparison.leftValue)} = {exactNumericValue(data.substitution.comparison.rightValue)}, so both sides agree.</p>
                </div>
            </> : <p>
                There is one solution, <strong>x = {exactNumericValue(data.solution.value)}</strong>.
                Substituting it into the original equation gives {exactNumericValue(data.substitution.comparison.leftValue)} on the left
                and {exactNumericValue(data.substitution.comparison.rightValue)} on the right.
            </p> : <p>{data.solution.kind === 'all'
                ? 'The last statement is an identity with no variable left. Every real x is a solution.'
                : 'The last statement is false with no variable left. No real x satisfies the equation.'}</p>}
        </section>}
    </main>;
}
