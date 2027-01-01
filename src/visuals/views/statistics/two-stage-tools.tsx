import {type StageFilter, type StagePath, twoStageContexts, type TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';
import {type ChanceRepresentation, TwoStageDisplay} from './two-stage-displays.tsx';

const defaultMode = (representation: ChanceRepresentation) => representation === 'tree' ? 'branches' : 'counts';

function ToolSetting({label, value}: {label: string; value?: string}) {
    return <div>
        <dt>{label}</dt>
        <dd className="mt-1 min-w-24 rounded border border-slate-400 bg-white px-2 py-1 font-medium">{value ?? '—'}</dd>
    </div>;
}

export function JointPreviewTool({data, representation, workedPaths}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation; workedPaths?: readonly StagePath[];
}) {
    const {stages} = twoStageContexts[data.context];
    const [setting, alternative] = representation === 'tree'
        ? ['Conditional branch probabilities', 'Joint probabilities at the leaves']
        : ['Joint counts', 'Relative frequencies within rows'];
    return <section className="overflow-hidden rounded-md border border-slate-300 bg-slate-50" data-role="joint-preview-tool">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-3 py-2 text-sm">
            <h2 className="font-semibold">Two-stage statistics tool</h2>
            <p>{representation === 'tree' ? 'Probability tree' : 'Two-way table'}</p>
        </div>
        <div className="space-y-3 p-3">
            <dl className="flex flex-wrap gap-3 text-sm">
                <ToolSetting label="First stage" value={workedPaths && stages[0].name} />
                <ToolSetting label="Second stage" value={workedPaths && stages[1].name} />
                <ToolSetting label="Display setting" value={workedPaths && setting} />
            </dl>
            {!workedPaths && <p className="text-sm"><strong>Display options</strong> {setting} or {alternative}</p>}
            <TwoStageDisplay data={data} representation={representation} mode={defaultMode(representation)}
                highlighted={workedPaths} />
        </div>
    </section>;
}

export function ConditionFilterTool({data, representation, worked}: {
    data: TwoStageExperimentProblem; representation: ChanceRepresentation; worked?: {filter: StageFilter; path: StagePath};
}) {
    const filter = worked?.filter;
    const stage = filter && twoStageContexts[data.context].stages[filter.stage];
    return <section className="space-y-3 rounded-md border border-slate-300 bg-slate-50 p-3" data-role="condition-filter-tool">
        <dl className="flex flex-wrap gap-3 text-sm">
            <ToolSetting label="Filter variable" value={stage?.name} />
            <ToolSetting label="Group to keep" value={filter && stage?.values[filter.outcome]} />
        </dl>
        <TwoStageDisplay data={data} representation={representation} mode={defaultMode(representation)}
            filter={filter} highlighted={worked && [worked.path]} />
    </section>;
}
