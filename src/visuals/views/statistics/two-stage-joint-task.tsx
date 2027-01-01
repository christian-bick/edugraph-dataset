import {isTwoStageExperimentProblem} from '../../../types/problem-guards/two-stage-experiments.ts';
import {countPaths, modelPaths, pathProbabilityRecords, simplifyProbability, type StagePath, twoStageContexts,
    type TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {type ChanceRepresentation, pathLabel, probabilityText, TwoStageDisplay} from './two-stage-displays.tsx';
import {JointPreviewTool} from './two-stage-tools.tsx';

function JointAnswer({data, paths, representation}: {
    data: TwoStageExperimentProblem; paths: readonly [StagePath, StagePath]; representation: ChanceRepresentation;
}) {
    const total = countPaths(data.counts, modelPaths);
    const successes = countPaths(data.counts, paths);
    const portions = paths.map(path => pathProbabilityRecords(data.counts, 0, path));
    const exact = probabilityText(simplifyProbability(successes, total));
    return <WorkedAnswer>
        {representation === 'tree' ? <>
            <p>The paths are disjoint. Multiply the prior and the conditional branch probability for each path.</p>
            <ul className="list-disc space-y-1 pl-5">{paths.map((path, i) => <li key={path.join('/')}>
                {pathLabel(data, path)} gives {probabilityText(portions[i]!.prior)} × {probabilityText(portions[i]!.branch)}
                {' = '}{probabilityText(portions[i]!.joint)}.
            </li>)}</ul>
            <p data-role="joint-result">Add the path probabilities: {portions.map(portion => probabilityText(portion.joint)).join(' + ')}
                {' = '}{exact}.</p>
        </> : <>
            <p>Add the two highlighted joint counts: {portions.map(portion => portion.joint[0]).join(' + ')} = {successes}.</p>
            <p data-role="joint-result">Divide by the grand total of {total}: {successes}/{total}
                {probabilityText([successes, total]) === exact ? '.' : ' = ' + exact + '.'}</p>
        </>}
    </WorkedAnswer>;
}

export function TwoStageJointTask({data, representation, digital, answer, seed}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation | undefined; digital: boolean; answer: boolean; seed: number;
}) {
    if (!isTwoStageExperimentProblem(data) || data.query.kind !== 'joint' || !representation) {
        throw new ViewValidationError('two-stage-joint-task', 'Expected two disjoint paths and a resolved probability display.');
    }
    const {paths} = data.query;
    const context = twoStageContexts[data.context];
    const mode = representation === 'tree' ? 'branches' : 'counts';
    return <ExerciseCard title="Find the probability of the two paths">
        <p>{context.source}</p>
        <p>The event occurs if the selected {context.subject === 'items' ? 'item' : context.subject === 'seeds' ? 'seed' : 'loan record'} follows either path:
            {' '}“{pathLabel(data, paths[0])}” or “{pathLabel(data, paths[1])}”. Find the event probability and show your calculation.</p>
        {digital && <p>{answer
            ? `Set the first variable to ${context.stages[0].name} and the second to ${context.stages[1].name}. Use ${representation === 'tree' ? 'conditional branch probabilities' : 'joint counts'}.`
            : `Choose the variables in experiment order and preview ${representation === 'tree' ? 'conditional branch probabilities' : 'joint counts'} to make the calculation.`}</p>}
        {digital ? <JointPreviewTool key={`${seed}/${answer}`} data={data} representation={representation} workedPaths={answer ? paths : undefined} />
            : <TwoStageDisplay data={data} representation={representation} mode={mode} highlighted={answer ? paths : undefined} />}
        {answer && <JointAnswer data={data} paths={paths} representation={representation} />}
    </ExerciseCard>;
}
