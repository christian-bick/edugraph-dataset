import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPowerRootMethodTraceProblem} from '../../../../types/power-root-method-trace.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PowerProductsTable, PowerRootRequest, RootBracketResult, RootBracketTable} from '../power-root-method-display.tsx';
import {PowerRootMethodReviewViewSchema, type PowerRootMethodReviewViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'power-root-method-review';

export function PowerRootMethodReviewCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: PowerRootMethodReviewViewConfig}) {
    const {data} = payload.problem;
    if (!isPowerRootMethodTraceProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact power or root iteration.');
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Check the proposed iteration">
        <PowerRootRequest data={data} />
        <p>Evaluate the proposed update and stopping rule. Explain the first failing step and how to fix it, or explain why the method works.</p>
        {data.operation === 'power'
            ? <><p>The proposed rule starts at 1, multiplies by {data.proposedMultiplier} each time, and reports
                {' '}{data.proposedProducts.at(-1)} after {data.proposedProducts.length - 1} updates.</p>
                <PowerProductsTable products={data.proposedProducts} complete />
                {solved && <WorkedAnswer>
                    {data.proposedMultiplier !== data.base
                        ? <p><strong>The update is wrong from the first step.</strong> Each new factor must be {data.base}, the base.</p>
                        : data.proposedProducts.length !== data.products.length
                            ? <p><strong>The rule stops one step early.</strong> The exponent requires {data.exponent} factors. Multiply once more by {data.base}.</p>
                            : <p><strong>The rule is valid.</strong> Every update multiplies by {data.base} and the rule stops after exactly
                                {' '}{data.exponent} factors.</p>}
                    <p>The correct power is <strong>{data.products.at(-1)}</strong>.</p>
                </WorkedAnswer>}</>
            : <><p>The proposed rule tests each midpoint square and uses the next bracket listed in its row.
                It stops after {data.updates} updates.</p>
                <RootBracketTable trace={data.proposedTrace} complete highlight={solved ? data.reverseUpdateAt : null} />
                {solved && <WorkedAnswer>
                    {data.reverseUpdateAt === null
                        ? <p><strong>The rule is valid.</strong> Each chosen half keeps the target strictly between the squares
                            of its endpoints, and the proposed rule stops after the required number of updates.</p>
                        : <p><strong>The first error is update {data.reverseUpdateAt + 1}.</strong> The midpoint squared is
                            {' '}{data.trace.steps[data.reverseUpdateAt]!.square}. Its square is
                            {' '}{data.trace.steps[data.reverseUpdateAt]!.square < data.radicand ? 'below' : 'above'} {data.radicand}, so
                            the midpoint should replace the {data.trace.steps[data.reverseUpdateAt]!.square < data.radicand ? 'lower' : 'upper'} endpoint.
                            The proposed half loses the root.</p>}
                    <RootBracketResult data={data} />
                </WorkedAnswer>}</>}
    </ExerciseCard>;
}

export const PowerRootMethodReview = withConfig(PowerRootMethodReviewViewSchema, PowerRootMethodReviewCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<PowerRootMethodReview payload={payload} />);
    };
}
