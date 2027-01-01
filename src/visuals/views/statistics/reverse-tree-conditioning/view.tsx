import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTwoStageExperimentProblem} from '../../../../types/problem-guards/two-stage-experiments.ts';
import {countPaths, jointCount, modelPaths, pathProbabilityRecords, restrictPaths, simplifyProbability, type StagePath,
    twoStageContexts, type TwoStageExperimentProblem} from '../../../../types/two-stage-experiments.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {probabilityText, stageValue, TwoStageDisplay} from '../two-stage-displays.tsx';
import {ReverseTreeConditioningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'reverse-tree-conditioning';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const percent = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 1});

function ReverseProof({data, path}: {data: TwoStageExperimentProblem; path: StagePath}) {
    const source = stageValue(data, 0, path[0]);
    const observation = stageValue(data, 1, path[1]);
    const incoming = restrictPaths({stage: 1, outcome: path[1]});
    const total = countPaths(data.counts, modelPaths);
    const evidence = countPaths(data.counts, incoming);
    const numerator = jointCount(data.counts, path);
    const posterior = probabilityText(simplifyProbability(numerator, evidence));
    return <WorkedAnswer>
        <p>Every first-stage group has one path to “{observation}.” Multiply along each of those paths.</p>
        <ul className="list-disc space-y-1 pl-5">{incoming.map(candidate => {
            const work = pathProbabilityRecords(data.counts, 0, candidate);
            return <li key={candidate[0]} data-role="observation-path" className={candidate[0] === path[0] ? 'font-semibold' : undefined}>
                {stageValue(data, 0, candidate[0])}: {probabilityText(work.prior)} × {probabilityText(work.branch)}
                {' = '}{probabilityText(work.joint)}.
            </li>;
        })}</ul>
        <p data-role="total-observation-probability">Add the disjoint path probabilities: P({observation}) =
            {' '}{incoming.map(candidate => probabilityText([jointCount(data.counts, candidate), total])).join(' + ')}
            {' = '}{probabilityText([evidence, total])}.</p>
        <p data-role="reverse-result">Divide the selected joint probability by this total.
            {' '}P({source} | {observation}) = ({numerator}/{total}) ÷ ({evidence}/{total}) = {posterior}.</p>
        <p>Among {twoStageContexts[data.context].subject} with the observation “{observation},” about {percent.format(numerator / evidence)} are from “{source}.”</p>
    </WorkedAnswer>;
}

export function ReverseTreeConditioningCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isTwoStageExperimentProblem(data) || data.query.kind !== 'reverse') {
        throw new ViewValidationError(VIEW_ID, 'Expected one later observation and its possible initial paths.');
    }
    const {path} = data.query;
    const source = stageValue(data, 0, path[0]);
    const observation = stageValue(data, 1, path[1]);
    return <ExerciseCard title="Infer the source from a later result">
        <p>{twoStageContexts[data.context].source}</p>
        <p>The observed result is “{observation}.” What is the probability that the initial group was “{source}”?
            Use all paths to the observed result and interpret the probability in context.</p>
        <TwoStageDisplay data={data} representation="tree" mode="branches"
            filter={isSolutionView ? {stage: 1, outcome: path[1]} : undefined} highlighted={isSolutionView ? [path] : undefined} />
        {isSolutionView && <ReverseProof data={data} path={path} />}
    </ExerciseCard>;
}

const View = withConfig(ReverseTreeConditioningViewSchema, ReverseTreeConditioningCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
