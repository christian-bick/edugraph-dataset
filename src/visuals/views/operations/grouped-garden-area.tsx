import {isQuadraticRationalContext} from '../../../types/problem-guards/quadratic-rational-context.ts';
import type {QuadraticRationalContextProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

export function GroupedGardenArea({data, viewId, rewrite, answer}: {
    data: QuadraticRationalContextProblem; viewId: string; rewrite: boolean; answer: boolean;
}) {
    if (!isQuadraticRationalContext(data) || data.context.kind !== 'garden-plots') {
        throw new ViewValidationError(viewId, 'Expected one group of garden plots with a common width and given extra length.');
    }
    const {plots, extraLength} = data.context;
    const {minimum, maximum} = data.domain;
    const expression = <>{plots}<i>w</i>(<i>w</i> + {extraLength})</>;
    const [constant, linear, square] = data.rule.reduced.numerator;
    if (constant !== 0 || !linear || !square) throw new ViewValidationError(viewId, 'Expected a zero constant and two positive terms.');
    return <ExerciseCard title="Find the area of identical garden plots">
        <p>There are {plots} identical rectangular plots. Each plot is {extraLength} m longer than it is wide.
            Each width is between {minimum} m and {maximum} m, inclusive.</p>
        <div className="flex flex-wrap items-center gap-3" role="img" aria-label="Identical plots with each longer side split into a width and an extra length">
            {Array.from({length: plots}, (_, index) => <svg key={index} width="100" height="75" viewBox="0 0 100 75">
                <rect x="5" y="6" width="72" height="47" fill="#dcfce7" stroke="#166534" strokeWidth="1.5" />
                <path d="M53 6V53" stroke="#166534" strokeWidth="1.4" strokeDasharray="4 3" />
                {(rewrite || answer) && <text x="29" y="67" fontSize="13" textAnchor="middle" fill="#14532d">w</text>}
                <text x="66" y="67" fontSize="12" textAnchor="middle" fill="#14532d">+{extraLength}</text>
            </svg>)}
        </div>
        {rewrite ? <p>Let <i>w</i> be the common width in metres. Starting with {expression}, expand and collect the terms.
            Keep the variable and its allowed range in your answer.</p>
            : <p>Define a variable for the common width and write a product for the total area. Explain the factor that gives each plot’s length.</p>}
        {answer && <WorkedAnswer>
            <p>Let <i>w</i> be the width in metres, with {minimum} ≤ <i>w</i> ≤ {maximum}. The length of one plot is <i>w</i> + {extraLength} metres.</p>
            {rewrite ? <p>{expression} = {plots}(<i>w</i><sup>2</sup> + {extraLength}<i>w</i>) = {square}<i>w</i><sup>2</sup> + {linear}<i>w</i> square metres.</p>
                : <p>The total area is {expression} square metres. Multiply the width by the length for one plot and multiply by the number of plots.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
