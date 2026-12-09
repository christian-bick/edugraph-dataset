import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SamplingErrorProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SimulatedFrequencies} from '../simulation-frequency-table.tsx';
import {SimulatedMarginConstructionViewSchema} from './spec.ts';
import '../../../../tailwind.css';
const id = 'simulated-margin-construction';
export function SimulatedMargin({data, answer}: {data: SamplingErrorProblem; answer: boolean}) {
    validateProblemData(id, data, [
        'sampleSize',
        'statistic',
        'outcomes',
        'highProbability',
        'parameter',
        'surveyEstimate',
        'estimateCounts',
        'errorCounts',
        'coveragePercent',
        'requiredCount',
        'radius',
        'belowRadius',
        'covered',
        'interval'
    ]);
    const mean = data.statistic === 'mean',
        n = data.sampleSize,
        [low, high] = data.outcomes;
    const display = (numerator: number) => (mean ? String(numerator / n) : String((100 * numerator) / n) + '%');
    const radius = (numerator: number) => (mean ? `${numerator / n} minutes` : `${(100 * numerator) / n} percentage points`);
    return (
        <ExerciseCard title="Develop a simulated margin of error">
            <p>
                A random survey of {n} commuters from a large city roster{' '}
                {mean
                    ? `gave a mean wait of ${display(data.surveyEstimate)} minutes`
                    : `found that ${display(data.surveyEstimate)} used a bus pass`}
                . Estimate precision for {mean ? 'the population mean wait' : 'the population proportion using a pass'}.
            </p>
            <p>
                {mean
                    ? `The simulation assumes a wait of ${high} minutes with probability ${data.highProbability}, otherwise ${low} minutes. The model mean is ${display(data.parameter)} minutes.`
                    : `The simulation assumes independent pass use with probability ${data.highProbability}. The model proportion is ${display(data.parameter)}.`}{' '}
                Each of {data.simulatedEstimates.length} simulated surveys drew {n} independent responses from this model.
            </p>
            <SimulatedFrequencies
                label={mean ? 'Sample mean (min)' : 'Sample proportion'}
                entries={data.estimateCounts.map(({estimate, count}) => [display(estimate), count])}
            />
            <p>
                Find the smallest margin covering at least {data.coveragePercent}% of the simulated absolute estimation
                errors. Apply it to the observed survey estimate, keeping the interval within the model’s possible range.
                State the assumptions for using your interval.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        Subtract the model parameter {display(data.parameter)} from each simulated estimate and take the
                        absolute value. At least {data.requiredCount} of {data.simulatedEstimates.length} errors must fit.
                    </p>
                    <SimulatedFrequencies
                        label={mean ? 'Absolute error (min)' : 'Absolute error (points)'}
                        entries={data.errorCounts.map(({error, count}) => [String(((mean ? 1 : 100) * error) / n), count])}
                    />
                    <p>
                        Only {data.belowRadius} errors are strictly below {radius(data.radius)}. Including that value covers{' '}
                        {data.covered} runs, so it is the smallest eligible margin.
                    </p>
                    <p>
                        Apply ±{radius(data.radius)} about {display(data.surveyEstimate)}. Within the allowed range the
                        interval is [{display(data.interval[0])}, {display(data.interval[1])}]{mean ? ' minutes' : ''}.
                    </p>
                    <p>
                        This empirical coverage assumes the roster represents the commuters, the sample behaves like
                        independent random draws and the response model reasonably describes their variation.
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(SimulatedMarginConstructionViewSchema, ({payload}: {payload: ViewRenderPayload<typeof id>}) => (
    <SimulatedMargin data={payload.problem.data} answer={payload.isSolutionView} />
));
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
