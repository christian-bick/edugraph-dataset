import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {functionRecordContext, FunctionRecordsTable, RecordPlot} from '../function-record-presentation.tsx';
import {type FunctionRecordDescriptionViewConfig, FunctionRecordDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-record-description';

export function FunctionRecordDescriptionCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: FunctionRecordDescriptionViewConfig;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const words = functionRecordContext(VIEW_ID, data);
    if (config.representation !== 'table' && config.representation !== 'plot') {
        throw new ViewValidationError(VIEW_ID, 'Expected a prepared table or plot.');
    }
    const example = data.records[2]!;
    return <ExerciseCard title="Describe the relationship in words">
        <p>{words.premise}</p>
        <div className={config.representation === 'plot' ? 'mx-auto max-w-[500px]' : 'mx-auto max-w-md'}>
            {config.representation === 'table'
                ? <FunctionRecordsTable columns={words} rows={data.records} />
                : <RecordPlot columns={words} given={data.records} />}
        </div>
        <p>Name the input and output quantities. Explain how the output depends on the input, then use one pair of values with units to check your rule.</p>
        {isSolutionView && <WorkedAnswer>
            <p><strong>Input</strong> {words.input}. <strong>Output</strong> {words.output}.</p>
            <p>{words.rule(data.amountPerItem, data.fixedAmount)}</p>
            <p data-role="checked-pair">
                The record pairs {example.x} {words.inputUnit} with {example.y} {words.outputUnit}.
                {data.fixedAmount ? ` Starting with ${data.fixedAmount} and adding ${data.amountPerItem} for each of the ${example.x} items gives ${example.y}.`
                    : ` Multiplying ${example.x} by ${data.amountPerItem} gives ${example.y}.`}
            </p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionRecordDescription = withConfig(FunctionRecordDescriptionViewSchema, FunctionRecordDescriptionCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<FunctionRecordDescription payload={payload} />);
    };
}
