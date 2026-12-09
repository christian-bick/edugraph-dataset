import type {AffineSolutionSetProblem} from '../../../types/affine-solution-set-problems.ts';
import {equationText, ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

function affineExpression(coefficient: number, constant: number) {
    return equationText(coefficient, constant).replace(/^y = /, '');
}

export function AffineSolutionSetTask({data, answer}: {data: AffineSolutionSetProblem; answer: boolean}) {
    if (data.kind === 'parameterized') {
        const [x, a, b, c, d] = data.letters;
        return <ExerciseCard title="Solve an equation with fixed parameters">
            <p>{a}{x} + {b} = {c}{x} + {d}</p>
            <p>Solve for {x} over the real numbers. Treat {a}, {b}, {c} and {d} as fixed real parameters.
                Give the conditions for one solution, every real solution and no solution.</p>
            {answer && <WorkedAnswer>
                <p>Subtract {c}{x} and {b} from both sides to obtain ({a} − {c}){x} = {d} − {b}.</p>
                <ul className="list-disc space-y-1 pl-6">
                    <li>If {a} ≠ {c}, divide by {a} − {c}. The unique solution is {x} = ({d} − {b})/({a} − {c}).</li>
                    <li>If {a} = {c} and {b} = {d}, the reduced equation is 0 = 0. Every real {x} is a solution.</li>
                    <li>If {a} = {c} and {b} ≠ {d}, the reduced equation asserts 0 equals a nonzero number. There is no solution.</li>
                </ul>
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    const {leftCoefficient: a, leftConstant: b, rightCoefficient: c, rightConstant: d, comparison, solution, inclusive, threshold} = data;
    const pivot = a - c;
    const endpoint = threshold && (threshold.denominator === 1 ? threshold.numerator.toString()
        : `${threshold.numerator}/${threshold.denominator}`);
    const sign = solution === 'below' ? inclusive ? '≤' : '<' : inclusive ? '≥' : '>';
    return <ExerciseCard title="Solve a linear inequality">
        <p>{affineExpression(a, b)} {comparison} {affineExpression(c, d)}</p>
        <p>Find the complete set of real solutions. Show how each step affects the comparison.</p>
        {answer && <WorkedAnswer>
            <p>Collect the variable terms on the left and constants on the right. This gives
                {' '}{affineExpression(pivot, 0)} {comparison} {d - b}.</p>
            {endpoint === null
                ? <p>The reduced statement {solution === 'all' ? 'is true for every real x, so the solution set is ℝ.'
                    : 'is false for every real x, so the solution set is ∅.'}</p>
                : <><p>Divide by {pivot}. {pivot < 0 ? 'Because this divisor is negative, reverse the comparison sign.'
                    : 'Because this divisor is positive, keep the comparison sign.'} This gives x {sign} {endpoint}.</p>
                    <p>The solution set is {solution === 'below' ? `(−∞, ${endpoint}${inclusive ? ']' : ')'}`
                        : `${inclusive ? '[' : '('}${endpoint}, ∞)`}.</p></>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
