import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPowerRootMethodTraceProblem} from '../../../../types/power-root-method-trace.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PowerProductsTable, PowerRootRequest, RootBracketResult, RootBracketTable} from '../power-root-method-display.tsx';
import {PowerRootMethodStepsViewSchema, type PowerRootMethodStepsViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'power-root-method-steps';

export function PowerRootMethodStepsCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: PowerRootMethodStepsViewConfig}) {
    const {data} = payload.problem;
    if (!isPowerRootMethodTraceProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact power or root iteration.');
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Complete the iteration">
        <PowerRootRequest data={data} />
        {data.operation === 'power'
            ? <><p>Start at 1. Multiply the running product by {data.base} once in each step. Fill each missing value
                and report the last product.</p>
                <PowerProductsTable products={data.products} complete={solved} />
                {solved && <WorkedAnswer><p>{data.base}<sup>{data.exponent}</sup> = <strong>{data.products.at(-1)}</strong>.
                    The final column uses exactly {data.exponent} factors of {data.base}.</p></WorkedAnswer>}</>
            : <><p>In each row, find the midpoint and square it. Keep the half whose end squares still enclose
                {' '}{data.radicand}. Complete both endpoints after each update and report the final bracket.</p>
                <RootBracketTable trace={data.trace} complete={solved} />
                {solved && <WorkedAnswer><RootBracketResult data={data} /></WorkedAnswer>}</>}
    </ExerciseCard>;
}

export const PowerRootMethodSteps = withConfig(PowerRootMethodStepsViewSchema, PowerRootMethodStepsCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<PowerRootMethodSteps payload={payload} />);
    };
}
