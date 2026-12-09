import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {TwoWayTable} from '../bivariate-categorical-display.tsx';
import {TwoWayRelativeFrequencyInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'two-way-relative-frequency-interpretation'>;
const View = withConfig(TwoWayRelativeFrequencyInterpretationViewSchema, ({payload}: {payload: Payload}) => {
    const data = payload.problem.data.table;
    const row = data.row.levels[0], column = data.column.levels[0];
    const count = data.counts[0][0];
    const byRow = data.conditional.orientation === 'row';
    const group = byRow ? row : column;
    const inner = byRow ? column : row;
    const margin = byRow ? data.rowTotals[0] : data.columnTotals[0];
    return <ExerciseCard title="Interpret relative frequencies">
        <p>These students were recorded in two categories.</p>
        <TwoWayTable data={data} showRelativeFrequencies={false} />
        <p>Interpret the three fractions. State which students each numerator counts and which
            group serves as the denominator.</p>
        <ol className="list-decimal space-y-1 pl-6">
            <li>{count}/{data.total}</li>
            <li>{margin}/{data.total}</li>
            <li>{count}/{margin}</li>
        </ol>
        {payload.isSolutionView && <WorkedAnswer>
            <p>{count}/{data.total} is the joint share. It counts students in both “{row}” and “{column}” out of all {data.total} students.</p>
            <p>{margin}/{data.total} is the marginal share. It counts all students in “{group}” out of all {data.total}, regardless of their other category.</p>
            <p>{count}/{margin} is the conditional share. Of the {margin} students in “{group}”, {count} are also
                in “{inner}”. The {byRow ? 'row' : 'column'} total supplies the denominator.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
