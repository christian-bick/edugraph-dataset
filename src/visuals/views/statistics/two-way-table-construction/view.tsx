import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateCategoricalDataProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {PairedSubjectRecords, TwoWayTable} from '../bivariate-categorical-display.tsx';
import {TwoWayTableConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'two-way-table-construction';

export function TwoWayTableConstructionCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isBivariateCategoricalDataProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.measure === 'conditional') throw new ViewValidationError(VIEW_ID, 'Expected joint counts or relative frequencies.');
    return <ExerciseCard title="Construct a two-way table">
        <p>Each numbered record gives both categories for one person. Complete the table with {data.measure === 'relative' ? 'fractions of all people' : 'counts of people'}, including the row and column totals.</p>
        <PairedSubjectRecords data={data} />
        <TwoWayTable data={data} artwork={payload.isSolutionView ? 'filled' : 'blank'} />
        {payload.isSolutionView && <WorkedAnswer>
            Tally each pair in its row and column. {data.measure === 'relative'
                ? `Divide each count by the total, ${data.total}. The last cell is one whole.`
                : 'The margins add the joint counts across each row and column.'}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const TwoWayTableConstruction = withConfig(TwoWayTableConstructionViewSchema, TwoWayTableConstructionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<TwoWayTableConstruction payload={payload} />);
    };
}
