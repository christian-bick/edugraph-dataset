import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ModelReferenceProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ModelConsistencyJudgmentViewSchema, type ModelConsistencyJudgmentViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';
const id = 'model-consistency-judgment';
export function ModelConsistencyJudgment({
    data,
    evidence,
    answer
}: {
    data: ModelReferenceProblem;
    evidence: NonNullable<Config['evidence']>;
    answer: boolean;
}) {
    validateProblemData(id, data, [
        'device',
        'successParts',
        'totalParts',
        'sampleSize',
        'observed',
        'observedCount',
        'tail',
        'expectedCount',
        'extremeCounts',
        'exact',
        'exactTotal',
        'exactExtreme',
        'simulation',
        'replicates',
        'simulationExtreme',
        'thresholdPercent'
    ]);
    const simulated = evidence === 'simulated',
        coin = data.device === 'coin',
        n = data.sampleSize;
    const counts = simulated ? data.simulation : data.exact,
        total = simulated ? data.replicates.length : data.exactTotal,
        extreme = simulated ? data.simulationExtreme : data.exactExtreme;
    const event = coin ? 'tails' : 'green';
    const rule =
        data.tail === 'upper'
            ? 'a count at least as high as the observed count'
            : data.tail === 'lower'
              ? 'a count at most as high as the observed count'
              : `a count at least as far from the model mean of ${data.expectedCount} as the observed count, on either side`;
    const percent = (100 * extreme) / total,
        questionModel = 100 * extreme <= data.thresholdPercent * total;
    return (
        <ExerciseCard title="Is the observed run consistent with the model?">
            <p>
                {coin
                    ? 'A proposed fair-coin model gives tails probability 1/2 on every toss.'
                    : `A spinner model gives each of ${data.totalParts} sectors the same chance. ${data.successParts} of the sectors are green.`}{' '}
                Trials are independent. Before collecting data, the team fixed a run of exactly {n}{' '}
                {coin ? 'tosses' : 'spins'} and chose to count {event} outcomes.
            </p>
            <p className="rounded border border-slate-300 p-2 text-base">
                <strong>Observed run</strong>　
                {data.observed.map(success => (coin ? (success ? 'T' : 'H') : success ? 'green' : 'other')).join(' · ')}.
                Count of {event}: {data.observedCount}.
            </p>
            <p>
                {simulated
                    ? `A computer repeated this same ${n}-trial protocol ${total} times under the model. The table counts the simulated runs.`
                    : `There are ${total} equally likely ordered ${coin ? 'coin-outcome' : 'sector'} sequences of length ${n} under the model. The table counts the sequences giving each value of the statistic.`}
            </p>
            <table className="w-full border-collapse text-center text-sm">
                <tbody>
                    <tr>
                        <th scope="row" className="border border-slate-300 p-1 text-left">
                            Count of {event}
                        </th>
                        {counts.map((_, k) => (
                            <td key={k} className="border border-slate-300 p-1">
                                {k}
                            </td>
                        ))}
                    </tr>
                    <tr>
                        <th scope="row" className="border border-slate-300 p-1 text-left">
                            {simulated ? 'Simulated runs' : 'Possible sequences'}
                        </th>
                        {counts.map((v, k) => (
                            <td key={k} className="border border-slate-300 p-1">
                                {v}
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
            <p>
                The team defined “as unusual” beforehand as {rule}. Question the model if the{' '}
                {simulated ? 'simulated fraction' : 'exact probability'} is at most {data.thresholdPercent}%. Does this run
                give reason to question the model? Use the reference distribution to justify your decision.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        The counts meeting the rule are {data.extremeCounts.join(', ')}. Their frequencies sum to {extreme}{' '}
                        of {total}, giving {simulated ? 'an estimated fraction' : 'an exact probability'} of {extreme}/
                        {total} (about {Number(percent.toFixed(3))}%).
                    </p>
                    <p>
                        {questionModel
                            ? 'This meets the unusual-result threshold and gives a reason to question the proposed model.'
                            : 'This exceeds the threshold, so the observed run gives insufficient reason to question this model.'}{' '}
                        {simulated
                            ? 'A new set of simulated runs can give a slightly different fraction.'
                            : 'This decision concerns how unusual the run is under the specified model.'}
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(
    ModelConsistencyJudgmentViewSchema,
    ({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) => {
        if (!config.evidence) throw new ViewValidationError(id, 'Choose computed or simulated evidence.');
        return (
            <ModelConsistencyJudgment
                data={payload.problem.data}
                answer={payload.isSolutionView}
                evidence={config.evidence}
            />
        );
    }
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
