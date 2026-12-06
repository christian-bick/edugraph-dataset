import type {BivariateModelObservationProblem, MeasuredQuantity} from '../../../types/grade-08-functions-statistics.ts';
import {NumberPairsTable} from '../grade-08-quantitative-display.tsx';

export function measurementLabel(quantity: MeasuredQuantity) {
    return `${quantity.name} (${quantity.unit})`;
}

export function MeasurementModelEvidence({data}: {data: BivariateModelObservationProblem}) {
    return <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
            <p>The fitted line summarizes paired measurements. The table shows some of the observations.</p>
            <p>Let x be {data.input.name.toLowerCase()} measured in {data.input.unit}, and y be predicted {data.output.name.toLowerCase()} measured in {data.output.unit}.</p>
        </div>
        <NumberPairsTable points={data.observations.slice(0, 4)} xLabel={measurementLabel(data.input)} yLabel={measurementLabel(data.output)} />
    </div>;
}
