import {useState} from 'react';
import {type ChanceStage, type StageFilter, type StagePath, twoStageContexts, type TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';
import {type ChanceDisplayMode, type ChanceRepresentation, TwoStageDisplay} from './two-stage-displays.tsx';

const control = 'ml-2 rounded border border-slate-400 bg-white px-2 py-1';
const button = 'rounded bg-slate-800 px-3 py-1.5 font-semibold text-white';
const defaultMode = (representation: ChanceRepresentation): ChanceDisplayMode => representation === 'tree' ? 'branches' : 'counts';

const stageSelect = (text: string, value: string, setValue: (next: string) => void, names: readonly string[]) =>
    <label>{text}<select className={control} value={value} onChange={event => setValue(event.target.value)}>
        <option value="">Choose variable</option>
        {names.map((name, index) => <option value={index} key={name}>{name}</option>)}
    </select></label>;

export function JointPreviewTool({data, representation, workedPaths}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation; workedPaths?: readonly StagePath[];
}) {
    const {stages} = twoStageContexts[data.context];
    const names = stages.map(stage => stage.name);
    const modes = representation === 'tree'
        ? [['branches', 'Conditional branch probabilities'], ['joints', 'Joint probabilities at the leaves']] as const
        : [['counts', 'Joint counts'], ['row-shares', 'Relative frequencies within rows']] as const;
    const [first, setFirst] = useState(workedPaths ? '0' : '');
    const [second, setSecond] = useState(workedPaths ? '1' : '');
    const [mode, setMode] = useState<ChanceDisplayMode | ''>(workedPaths ? defaultMode(representation) : '');
    const [preview, setPreview] = useState<{first: ChanceStage; mode: ChanceDisplayMode} | null>(
        workedPaths ? {first: 0, mode: defaultMode(representation)} : null);
    const [message, setMessage] = useState('');
    return <section className="space-y-3 rounded-md border border-slate-300 bg-slate-50 p-3" data-role="joint-preview-tool">
        <form className="flex flex-wrap items-end gap-3 text-sm" onSubmit={event => {
            event.preventDefault();
            if (!first || !second || first === second || !mode) {
                setPreview(null);
                setMessage('Choose two different stage variables and a display setting.');
                return;
            }
            const stage = Number(first) as ChanceStage;
            setPreview({first: stage, mode});
            setMessage(stage === 0 ? 'Preview uses the experiment’s stage order.' : 'Preview uses the reversed stage order.');
        }}>
            {stageSelect('First stage', first, setFirst, names)}
            {stageSelect('Second stage', second, setSecond, names)}
            <label>Display setting <select className={control} value={mode} onChange={event => setMode(event.target.value as ChanceDisplayMode | '')}>
                <option value="">Choose setting</option>
                {modes.map(([choice, label]) => <option key={choice} value={choice}>{label}</option>)}
            </select></label>
            <button type="submit" className={button}>Build preview</button>
        </form>
        {message && <p role="status" className="text-sm">{message}</p>}
        {preview && <TwoStageDisplay data={data} representation={representation} mode={preview.mode}
            first={preview.first} highlighted={workedPaths} />}
    </section>;
}

export function ConditionFilterTool({data, representation, worked}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation; worked?: {filter: StageFilter; path: StagePath};
}) {
    const {stages} = twoStageContexts[data.context];
    const [stage, setStage] = useState(worked ? String(worked.filter.stage) : '');
    const [outcome, setOutcome] = useState(worked ? String(worked.filter.outcome) : '');
    const [filter, setFilter] = useState(worked?.filter);
    const [message, setMessage] = useState('');
    const options = stage === '' ? [] : stages[Number(stage) as ChanceStage].values;
    return <section className="space-y-3 rounded-md border border-slate-300 bg-slate-50 p-3" data-role="condition-filter-tool">
        <form className="flex flex-wrap items-end gap-3 text-sm" onSubmit={event => {
            event.preventDefault();
            if (!stage || !outcome) {
                setMessage('Choose the variable and one group to keep.');
                return;
            }
            setFilter({stage: Number(stage) as ChanceStage, outcome: Number(outcome)});
            setMessage('Kept group: ' + options[Number(outcome)] + '.');
        }}>
            {stageSelect('Filter variable', stage, next => {
                setStage(next);
                setOutcome('');
            }, stages.map(stage => stage.name))}
            <label>Group to keep <select className={control} value={outcome} disabled={!stage} onChange={event => setOutcome(event.target.value)}>
                <option value="">Choose group</option>
                {options.map((name, index) => <option key={name} value={index}>{name}</option>)}
            </select></label>
            <button type="submit" className={button}>Apply filter</button>
            {filter && <button type="button" className="px-2 py-1 underline" onClick={() => {
                setStage('');
                setOutcome('');
                setFilter(undefined);
                setMessage('');
            }}>Clear filter</button>}
        </form>
        {message && <p role="status" className="text-sm">{message}</p>}
        <TwoStageDisplay data={data} representation={representation} mode={defaultMode(representation)}
            filter={filter} highlighted={worked && [worked.path]} />
    </section>;
}
