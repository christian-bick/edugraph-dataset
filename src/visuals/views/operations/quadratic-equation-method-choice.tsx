import type {QuadraticEquationMethodConstraintsProblem} from '../../../types/equation-method-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {equationNumber as number} from './linear-equation-method-rendering.tsx';
import {PolynomialEquationPremise, QuadraticSubstitution} from './quadratic-equation-method-rendering.tsx';

export function QuadraticEquationMethodChoice({data, solved}: {data: QuadraticEquationMethodConstraintsProblem; solved: boolean}) {
    const {roots, trialRows, graphStep, sides, center, level} = data;
    const shift = center ? `x ${center > 0 ? '−' : '+'} ${Math.abs(center)}` : 'x';
    return <ExerciseCard title="Choose a method for a quadratic equation">
        <PolynomialEquationPremise sides={sides} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-slate-200 px-3 py-2 text-base">
            <dt className="font-semibold">Accuracy</dt><dd>Give all exact solutions.</dd>
            <dt className="font-semibold">Trial table</dt><dd>Available inputs are {trialRows.map(row => number(row.x)).join(', ')}.</dd>
            <dt className="font-semibold">Graph paper</dt><dd>Both axes have a grid line every {graphStep} unit.</dd>
            <dt className="font-semibold">Algebra</dt><dd>You may transform both sides by hand.</dd>
        </dl>
        <p>Recommend a method. Use the equation and available resources to explain how it compares with another method in effort and accuracy.</p>
        {solved && <WorkedAnswer>
            {roots.kind === 'integer-pair' ? <div data-role="quadratic-trial-method" className="space-y-2">
                <p><strong>Try the available inputs.</strong> Two of the listed inputs give exact matches.</p>
                {trialRows.filter(row => roots.inputs.includes(row.x)).map(row => <QuadraticSubstitution key={row.x} sides={sides} x={row.x} y={row.g} />)}
                <p>The sides agree at only these two values because their difference is a nonzero quadratic.
                    Graphing requires plotting two curves and checking the readings; the short list gives both exact answers directly.</p>
            </div> : <div data-role="quadratic-algebra-method" className="space-y-2">
                <p><strong>Use algebra.</strong> Move all terms to one side and complete the square to get ({shift})² = {level}.
                    The exact inputs are <strong>{center ? number(center) + ' ' : ''}± √{level}</strong>.</p>
                <p>At the available inputs the two sides differ by {trialRows.map(row => number(row.f! - row.g)).join(', ')}, respectively.
                    Every trial misses.</p>
                <p>The crossings fall between {roots.graphIntervals.map(([lo, hi]) => `x = ${number(lo)} and x = ${number(hi)}`).join(', and between ')}.
                    Graph readings give estimates within those grid intervals. Algebra gives both exact values.</p>
            </div>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
