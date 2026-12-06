import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateCategoricalDataProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {TwoWayTable} from '../bivariate-categorical-display.tsx';
import {TwoWayTableInterpretationViewSchema, type TwoWayTableInterpretationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'two-way-table-interpretation';

export function TwoWayTableInterpretationCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: TwoWayTableInterpretationViewConfig;
}) {
    const {data} = payload.problem;
    if (!isBivariateCategoricalDataProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.measure === 'conditional') throw new ViewValidationError(VIEW_ID, 'Expected joint counts or relative frequencies.');
    if (!config.cell) throw new ViewValidationError(VIEW_ID, 'Expected a selected joint cell.');
    const [row, column] = config.cell;
    const rowCategory = data.row.levels[row], columnCategory = data.column.levels[column];
    const relative = data.measure === 'relative';
    return <ExerciseCard title="Interpret a two-way table">
        <p>The table records {relative ? 'fractions of all the people' : 'counts of people'}. Explain what the highlighted cell and its row total tell you about the two categories.</p>
        <TwoWayTable data={data} highlight={config.cell} />
        {payload.isSolutionView && <WorkedAnswer>
            <p>The highlighted joint cell describes people recorded as “{rowCategory}” and “{columnCategory}” together. There are {data.counts[row][column]}{relative ? ` out of ${data.total} people` : ' people'} in that cell.</p>
            <p>The highlighted row total covers everyone recorded as “{rowCategory}” across both column categories. That is {data.rowTotals[row]}{relative ? ` out of ${data.total} people` : ' people'}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const TwoWayTableInterpretation = withConfig(TwoWayTableInterpretationViewSchema, TwoWayTableInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<TwoWayTableInterpretation payload={payload} />);
    };
}
