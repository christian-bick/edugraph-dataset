import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPairedFunctionRelationsProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {FunctionPropertyComparison as ComparisonExercise} from '../paired-function-comparison.tsx';
import {FunctionPropertyComparisonViewSchema, type FunctionPropertyComparisonViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-property-comparison';

export function FunctionPropertyComparisonCore({config, payload}: {
    config: FunctionPropertyComparisonViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isPairedFunctionRelationsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.property === 'unit-rate' || !config.representations) throw new ViewValidationError(VIEW_ID, 'Expected two functions and their requested representations.');
    return <ComparisonExercise data={data} forms={config.representations} seed={payload.seed} solved={payload.isSolutionView} />;
}

export const FunctionPropertyComparison = withConfig(FunctionPropertyComparisonViewSchema, FunctionPropertyComparisonCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FunctionPropertyComparison payload={payload} />);
    };
}
