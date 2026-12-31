import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isValidStandardAlgorithmProblem, standardAlgorithmPresentation} from '../standard-algorithm-helpers.ts';
import {StandardAlgorithmPlaceValueTable} from '../standard-algorithm-place-value-table.tsx';
import {type OperationsStandardAlgorithmExplanationViewConfig, OperationsStandardAlgorithmExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-standard-algorithm-explanation';

function explainExchange(operation: 'addition' | 'subtraction', columns: ReturnType<typeof standardAlgorithmPresentation>['columns']) {
    const index = columns.findIndex(column => column.regroupOut === 1);
    if (index < 0) {
        return operation === 'addition'
            ? 'Every column sum fits in one digit. Its units can all stay in that place.'
            : 'Each top digit supplies enough units for subtraction from its own place, so no borrowing is needed.';
    }

    const column = columns[index]!;
    const next = columns[index + 1]!;
    return operation === 'addition'
        ? `The ${column.placeName} column has ${column.workingValue} units. Exchange ten of them for one unit in the ${next.placeName} place and leave ${column.resultDigit} in the ${column.placeName} place. The amount stays the same.`
        : `The ${column.placeName} column needs more units. Exchange one unit of the ${next.placeName} place for ten units of the ${column.placeName} place. The next column records the unit used for that exchange, so the top number's value stays the same.`;
}

export function OperationsStandardAlgorithmExplanationCore({payload}: {
    config: OperationsStandardAlgorithmExplanationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['task', 'operation', 'topValue', 'bottomValue', 'result', 'columns']);
    if (!isValidStandardAlgorithmProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'The arithmetic and place-value records must agree.');
    }

    const presentation = standardAlgorithmPresentation(data);
    return (
        <main className="w-[980px] rounded-2xl bg-white p-7 font-sans text-slate-900">
            <p className="mb-4 text-center font-mono text-2xl font-bold">{presentation.solutionEquation}</p>
            <StandardAlgorithmPlaceValueTable columns={presentation.columns} operation={data.operation} isSolutionView={true} emphasizeResult={isSolutionView} />
            {isSolutionView ? (
                <p className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-5 py-4 text-base leading-relaxed text-emerald-950">
                    Align digits of the same place so each column works with the same size of unit. Start with ones because an exchange in a lower place affects the next place. {explainExchange(data.operation, presentation.columns)}
                </p>
            ) : (
                <p className="mt-4 text-center text-lg font-semibold">
                    Explain why the digits are aligned by place, why the work starts with ones, and how the work shows whether an exchange is needed.
                </p>
            )}
        </main>
    );
}

export const OperationsStandardAlgorithmExplanation = withConfig(OperationsStandardAlgorithmExplanationViewSchema,
    OperationsStandardAlgorithmExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsStandardAlgorithmExplanation payload={payload} />);
    };
}
