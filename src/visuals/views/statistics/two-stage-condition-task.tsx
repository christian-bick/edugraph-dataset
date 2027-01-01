import {isTwoStageExperimentProblem} from '../../../types/problem-guards/two-stage-experiments.ts';
import {type ChanceStage, countPaths, jointCount, modelPaths, restrictPaths, type StageFilter, type StagePath,
    twoStageContexts, type TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {type ChanceRepresentation, stageValue, TwoStageDisplay} from './two-stage-displays.tsx';
import {ConditionFilterTool} from './two-stage-tools.tsx';

export function TwoStageConditionTask({data, representation, digital, answer, seed}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation | undefined; digital: boolean; answer: boolean; seed: number;
}) {
    if (!isTwoStageExperimentProblem(data) || data.query.kind !== 'conditioning' || !representation) {
        throw new ViewValidationError('two-stage-conditioning-task', 'Expected an event, a conditioning group and a resolved probability display.');
    }
    const {path, given} = data.query;
    const target: ChanceStage = given === 0 ? 1 : 0;
    const context = twoStageContexts[data.context];
    const condition = stageValue(data, given, path[given]);
    const event = stageValue(data, target, path[target]);
    const filter: StageFilter = {stage: given, outcome: path[given]};
    const conditional = `P(${event} | ${condition})`;
    const reversed = `P(${condition} | ${event})`;
    const joint = `P(${event} and ${condition})`;
    const formulas = [conditional, reversed, joint];
    const offset = seed % formulas.length;
    const options = [...formulas.slice(offset), ...formulas.slice(0, offset)];
    const cell = jointCount(data.counts, path);
    const contextPaths: readonly StagePath[] = restrictPaths(filter);
    const group = countPaths(data.counts, contextPaths);
    const reverseTotal = countPaths(data.counts, restrictPaths({stage: target, outcome: path[target]}));
    const total = countPaths(data.counts, modelPaths);
    return <ExerciseCard title="Identify the conditioning group">
        <p>{context.source}</p>
        <p className="font-semibold">{given === 0
            ? `Among ${context.subject} from “${condition},” what is the probability of “${event}”?`
            : `Among ${context.subject} with the result “${condition},” what is the probability the source is “${event}”?`}</p>
        {digital ? <ConditionFilterTool key={`${seed}/${answer}`} data={data} representation={representation}
            worked={answer ? {filter, path} : undefined} />
            : <TwoStageDisplay data={data} representation={representation} mode={representation === 'tree' ? 'branches' : 'counts'}
                filter={answer ? filter : undefined} highlighted={answer ? [path] : undefined} />}
        <p>{digital ? 'Use the filter to check which outcomes remain. ' : ''}Which expression matches the question?
            Identify what must be given and which event is sought.</p>
        <ul className="list-disc space-y-1 pl-6">{options.map(option => <li key={option}>{option}</li>)}</ul>
        {answer && <WorkedAnswer>
            <p data-role="conditional-choice">{conditional} matches. Keep the highlighted group “{condition}” and look for the event “{event}.”
                The shared count is {cell} out of {group} in the given group.</p>
            <p>{reversed} uses the “{event}” group as denominator and gives {cell}/{reverseTotal}.
                {' '}{joint} uses the full set and gives {cell}/{total}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
