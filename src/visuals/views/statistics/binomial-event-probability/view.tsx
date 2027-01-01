import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {countCombinations, exactBinomialCumulative, exactBinomialMass} from '../../../../types/binomial-counts.ts';
import {isBinomialCountProblem} from '../../../../types/problem-guards/binomial-counts.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {asDecimal, countProbability, probabilityPercent, SpinSetup} from '../binomial-count-displays.tsx';
import {BinomialEventProbabilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'binomial-event-probability';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

export function BinomialEventProbabilityCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isBinomialCountProblem(data) || (data.relation !== 'mass' && data.relation !== 'cumulative')) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact binomial point event or an inclusive count threshold.');
    }
    const {model, count} = data;
    const cumulative = data.relation === 'cumulative';
    const group = cumulative ? Array.from({length: count + 1}, (_, k) => k) : [count];
    const probability = cumulative ? exactBinomialCumulative(model, count) : exactBinomialMass(model, count);
    const [a, b] = model.probability;
    const expression = `P(X ${cumulative ? '≤' : '='} ${count})`;
    const event = `${cumulative ? 'at most' : 'exactly'} ${count} teal ${count === 1 && !cumulative ? 'result' : 'results'}`;
    return <ExerciseCard title="Find the chance of a success count">
        <SpinSetup model={model} />
        <p>What is the chance of {event}? State the count event, calculate its probability and interpret the result.</p>
        {isSolutionView && <WorkedAnswer>
            <p>Let X be the number of teal results. The event is {expression}. For a count k, the binomial term is
                C({model.trials}, k) × ({a}/{b})<sup>k</sup> × ({b - a}/{b})<sup>{model.trials} − k</sup>.</p>
            {cumulative ? <p>Include every count from 0 through {count}. The exact numerators for those terms are
                {' '}{group.map(k => String(exactBinomialMass(model, k)[0])).join(' + ')} over the common denominator {String(probability[1])}.</p>
                : <p>C({model.trials}, {count}) = {String(countCombinations(model.trials, count))}, so the term is
                    {' '}{String(countCombinations(model.trials, count))} × ({a}/{b})<sup>{count}</sup> × ({b - a}/{b})<sup>{model.trials - count}</sup>.</p>}
            <p className="font-semibold" data-role="binomial-event-result">{expression} = {countProbability(probability)}
                {' '}(about {probabilityPercent(asDecimal(probability))}).</p>
            <p>About {probabilityPercent(asDecimal(probability))} of these {model.trials}-spin runs would have {event}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(BinomialEventProbabilityViewSchema, BinomialEventProbabilityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
