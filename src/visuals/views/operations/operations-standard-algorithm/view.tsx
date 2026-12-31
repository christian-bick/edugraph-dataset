import {createRoot} from 'react-dom/client';
import {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {
    isValidStandardAlgorithmProblem,
    standardAlgorithmPresentation
} from '../standard-algorithm-helpers.ts';
import {StandardAlgorithmPlaceValueTable} from '../standard-algorithm-place-value-table.tsx';
import {
    OperationsStandardAlgorithmViewConfig,
    OperationsStandardAlgorithmViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: OperationsStandardAlgorithmViewConfig;
    payload: ViewRenderPayload<'operations-standard-algorithm'>;
}

const OperationsStandardAlgorithmCore = ({config: _config, payload}: CoreProps) => {
    const {problem, isSolutionView} = payload;
    const data = problem.data;
    validateProblemData('operations-standard-algorithm', data, [
        'task',
        'operation',
        'topValue',
        'bottomValue',
        'result',
        'columns'
    ]);
    if (!isValidStandardAlgorithmProblem(data)) {
        throw new ViewValidationError(
            'operations-standard-algorithm',
            'The values and ordered place-value carry or borrow chain must agree.'
        );
    }

    const presentation = standardAlgorithmPresentation(data);
    const operationLabel = data.operation === 'addition' ? 'addition' : 'subtraction';
    return (
        <div className="w-[980px] rounded-2xl bg-white p-7 font-sans shadow-[0_10px_32px_rgba(15,23,42,0.08)]">
            <div className="text-center">
                <div className="text-sm font-bold uppercase tracking-[0.16em] text-indigo-700">
                    Standard {operationLabel} algorithm
                </div>
                <div className="mt-1 text-xl font-bold text-slate-800">{presentation.prompt}</div>
                <div className={`mx-auto mt-3 w-fit rounded-lg border-2 px-6 py-2 font-mono text-2xl font-bold ${isSolutionView ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-dashed border-slate-300 text-slate-700'}`}>
                    {isSolutionView ? presentation.solutionEquation : presentation.questionEquation}
                </div>
            </div>

            <div className="mt-5">
                <StandardAlgorithmPlaceValueTable
                    columns={presentation.columns}
                    operation={data.operation}
                    isSolutionView={isSolutionView}
                />
            </div>

            {isSolutionView ? (
                <div className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-5 py-3 text-center text-sm font-semibold leading-relaxed text-emerald-950">
                    {presentation.explanation}
                </div>
            ) : (
                <div className="mt-4 rounded-xl border-2 border-dashed border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-600">
                    Work from the ones place to the left. Record each {data.operation === 'addition' ? 'carry' : 'borrow'}, calculation, and result digit.
                </div>
            )}
        </div>
    );
};

export const OperationsStandardAlgorithm = withConfig(
    OperationsStandardAlgorithmViewSchema,
    OperationsStandardAlgorithmCore
);

let root: ReturnType<typeof createRoot> | null = null;

window.renderView = (payload: ViewRenderPayload<'operations-standard-algorithm'>) => {
    const container = document.getElementById('view');
    if (container) {
        if (!root) root = createRoot(container);
        root.render(<OperationsStandardAlgorithm payload={payload} />);
    }
};
