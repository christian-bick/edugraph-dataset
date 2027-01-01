import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {FunctionRecordGraphingPanel} from '../function-record-graphing-panel.tsx';
import {functionRecordContext, FunctionRecordsTable, recordPair, RecordPlot} from '../function-record-presentation.tsx';
import {type FunctionRecordTransferViewConfig, FunctionRecordTransferViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-record-transfer';

export function FunctionRecordTransferCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: FunctionRecordTransferViewConfig;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    const words = functionRecordContext(VIEW_ID, data);
    const {records} = data;
    const indices: readonly number[] | undefined = config.givenPlot;
    if (!Array.isArray(indices) || indices.length !== 2 || !indices.every(index => Number.isInteger(index) && index >= 0 && index < records.length)
        || indices[0] === indices[1]) {
        throw new ViewValidationError(VIEW_ID, 'Expected two distinct provided points.');
    }
    const given = records.filter((_, index) => indices.includes(index));
    const missing = records.filter((_, index) => !indices.includes(index));
    return <ExerciseCard title="Complete the table and plot">
        <p>{words.premise} Read the blue points to fill the missing table values. Use the other rows to plot the missing points.</p>
        {config.digital ? <>
            <p>Choose the horizontal and vertical columns, then plot the completed table to add the missing points.</p>
            <FunctionRecordGraphingPanel key={JSON.stringify([seed, isSolutionView, data, indices])}
                rows={records} columns={words} blankRows={indices} givenPoints={given} solution={isSolutionView} />
        </> : <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <FunctionRecordsTable columns={words} rows={records}
                outputCell={({y}, index) => !isSolutionView && indices.includes(index) ? '□' : y} />
            <RecordPlot columns={words} given={given} plotted={isSolutionView ? missing : []} />
        </div>}
        {isSolutionView && <WorkedAnswer>
            <p>Pairs read from the given points {given.map(recordPair).join(' and ')}.</p>
            <p>Pairs added to the plot {missing.map(recordPair).join(', ')}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionRecordTransfer = withConfig(FunctionRecordTransferViewSchema, FunctionRecordTransferCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<FunctionRecordTransfer payload={payload} />);
    };
}
