import type {AffineEquationReduction, SingleVariableAffineProblem} from '../../../types/equations-and-slope.ts';
import {isSingleVariableAffineProblem} from '../../../types/problem-guards/single-variable-affine-equation.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExactNumericExpression, exactNumericValue} from './numerical-power-expression-format.tsx';
import {affineEquationLine, affineStepOperation} from './single-variable-affine-rendering.tsx';

export function validateReasoningEquation(viewId: string, data: SingleVariableAffineProblem) {
    validateProblemData(viewId, data, ['kind', 'equation', 'reductions', 'solution']);
    if (!isSingleVariableAffineProblem(data)) throw new ViewValidationError(viewId, 'Expected a verified chain of affine equations.');
}

function warrant(step: AffineEquationReduction) {
    switch (step.kind) {
        case 'distribute': return 'The distributive law replaces the grouped expression with an equal expression for every x.';
        case 'collect': return 'Adding the coefficients of like terms preserves the value of the expression for every x.';
        case 'subtract-variable-term': return 'For a fixed x this term has the same value on both sides. Subtracting the same value preserves equality.';
        case 'subtract-constant': return 'Subtracting the same number from two equal quantities leaves equal quantities.';
        case 'divide-by-coefficient': return `The divisor ${exactNumericValue(step.operand!)} is nonzero, so dividing both equal quantities by it preserves equality.`;
    }
}

export function EquationChain({data, reasons}: {data: SingleVariableAffineProblem; reasons: boolean}) {
    return <ol className="list-decimal space-y-2 pl-7">
        <li><span className="font-mono">{affineEquationLine(data.equation)}</span></li>
        {data.reductions.map((step, index) => <li key={index}>
            <span className="font-mono">{affineEquationLine(step.equation)}</span>
            {reasons && <p className="text-base">{affineStepOperation(step)}. {warrant(step)}</p>}
        </li>)}
    </ol>;
}

export function CompleteSolutionArgument({data}: {data: SingleVariableAffineProblem}) {
    if (data.solution.kind !== 'one') return data.solution.kind === 'none'
        ? <p>A solution would have to satisfy the last equality, which is false. Therefore the original equation has no solution.</p>
        : <p>The last equality holds for every <i>x</i>. All the transformations are reversible,
            so every <i>x</i> in the domain satisfies the original equation.</p>;
    const check = data.substitution!;
    const value = exactNumericValue(data.solution.value);
    return <div className="space-y-1">
        <p>Thus any solution must be <i>x</i> = {value}. Substitute {value} into the original equation.</p>
        <p className="break-words font-mono"><ExactNumericExpression node={check.left.calculation.expression}/> = <ExactNumericExpression node={check.right.calculation.expression}/></p>
        <p>The left side equals {exactNumericValue(check.comparison.leftValue)} and the right side equals {exactNumericValue(check.comparison.rightValue)}.
            Thus {value} satisfies the original equation and is its only solution.</p>
    </div>;
}
