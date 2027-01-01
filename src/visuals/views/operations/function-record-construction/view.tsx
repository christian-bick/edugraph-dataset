import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {FunctionRecordGraphingPanel} from '../function-record-graphing-panel.tsx';
import {functionRecordContext, FunctionRecordsTable, recordPair, RecordPlot} from '../function-record-presentation.tsx';
import {type FunctionRecordConstructionViewConfig, FunctionRecordConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-record-construction';

export function FunctionRecordConstructionCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: FunctionRecordConstructionViewConfig;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    const words = functionRecordContext(VIEW_ID, data);
    const {records} = data;
    return <ExerciseCard title="Build a table and plot from a rule">
        <p>{words.premise} {words.rule(data.amountPerItem, data.fixedAmount)}</p>
        {config.digital ? <>
            <p>Complete the table. Choose the input column for the horizontal axis and the output column for the vertical axis, then plot the rows.</p>
            <FunctionRecordGraphingPanel key={JSON.stringify([seed, isSolutionView, data])} rows={records} columns={words}
                blankRows={records.map((_, index) => index)} solution={isSolutionView} />
        </> : <>
            <p>Complete the table, then plot the five pairs as separate points.</p>
            <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <FunctionRecordsTable columns={words} rows={records} outputCell={({y}) => isSolutionView ? y : '□'} />
                <RecordPlot columns={words} plotted={isSolutionView ? records : []} />
            </div>
        </>}
        {isSolutionView && <WorkedAnswer>
            <p>The plotted pairs in input-output order are {records.map(recordPair).join(', ')}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionRecordConstruction = withConfig(FunctionRecordConstructionViewSchema, FunctionRecordConstructionCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<FunctionRecordConstruction payload={payload} />);
    };
}
