import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalRootBoundaryProblem} from '../../../../types/problem-guards/rational-root-boundary.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalRootCounterexampleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'irrational-root-counterexample';

export function IrrationalRootCounterexampleCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isRationalRootBoundaryProblem(data)) throw new ViewValidationError(id, 'Expected a positive nonsquare integer between consecutive squares.');
    const {radicand, neighboringSquares: [low, high]} = data;
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Can every square have a rational side length?">
        <div className="flex flex-wrap items-center gap-6">
            <figure className="grid h-32 w-32 place-items-center border-2 border-blue-800 bg-blue-50 text-center text-base" aria-label="Square with an integer area">
                <figcaption>{solved ? <>Area {radicand}<br />square units</> : <>Integer area<br />in square units</>}</figcaption>
            </figure>
            <div className="min-w-[220px] flex-1 space-y-2">
                <p>A square has an integer area from {low.area} to {high.area} square units, inclusive.</p>
                <p>Give an area that disproves the claim that the side length is always rational. Explain why no ratio of integers gives the
                    exact length and give the real number that does.</p>
            </div>
        </div>
        {solved && <WorkedAnswer>
            <p data-role="root-counterexample">Choose area <strong>{radicand}</strong>. Since {low.root}<sup>2</sup> = {low.area} &lt; {radicand} &lt; {high.area}
                {' '}= {high.root}<sup>2</sup>, {radicand} is between consecutive integer squares.</p>
            <p data-role="root-divisibility-proof">Suppose √{radicand} = <i>a</i>/<i>b</i> in lowest terms with <i>b</i> &gt; 0.
                Then <i>a</i><sup>2</sup> = {radicand}<i>b</i><sup>2</sup>. Any prime dividing <i>b</i> would divide <i>a</i><sup>2</sup>
                {' '}and hence <i>a</i>. Lowest terms require <i>b</i> = 1. This would give an integer square root,
                which the consecutive squares rule out.</p>
            <p data-role="root-number-system-extension">The exact side length is the positive real number <strong>√{radicand}</strong>,
                whose square is {radicand}. This root is irrational, so taking square roots of positive rational numbers can leave the rational numbers.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const IrrationalRootCounterexample = withConfig(IrrationalRootCounterexampleViewSchema, IrrationalRootCounterexampleCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<IrrationalRootCounterexample payload={payload} />);
};
