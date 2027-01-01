import {type ChanceStage, countPaths, jointCount, modelPaths, pathProbabilityRecords, restrictPaths, type StageFilter,
    type StagePath, twoStageContexts, type TwoStageExperimentProblem} from '../../../types/two-stage-experiments.ts';

export type ChanceRepresentation = 'tree' | 'table';
export type ChanceDisplayMode = 'branches' | 'joints' | 'counts' | 'row-shares';
export const stageValue = (data: TwoStageExperimentProblem, stage: ChanceStage, outcome: number): string =>
    twoStageContexts[data.context].stages[stage].values[outcome]!;
export const probabilityText = ([numerator, denominator]: readonly [number, number]): string => `${numerator}/${denominator}`;
export const pathLabel = (data: TwoStageExperimentProblem, [first, second]: StagePath): string =>
    stageValue(data, 0, first) + ' and ' + stageValue(data, 1, second);
const teal = '#0a7264', blue = '#355c79';
const cell = 'border border-slate-300 px-2 py-1.5';

type DisplayProps = {
    data: TwoStageExperimentProblem;
    representation: ChanceRepresentation;
    mode: ChanceDisplayMode;
    first?: ChanceStage;
    filter?: StageFilter;
    highlighted?: readonly StagePath[];
};

function samePath(a: StagePath, b: StagePath): boolean {
    return a[0] === b[0] && a[1] === b[1];
}

function selectPath(path: StagePath, filter: StageFilter | undefined, highlighted: readonly StagePath[]) {
    return {kept: !filter || path[filter.stage] === filter.outcome, focus: highlighted.some(candidate => samePath(path, candidate))};
}

function Tree({data, first, mode, filter, highlighted}: Required<Pick<DisplayProps, 'first' | 'highlighted'>> &
    Pick<DisplayProps, 'data' | 'mode' | 'filter'>) {
    const stages = twoStageContexts[data.context].stages;
    const second = first === 0 ? 1 : 0;
    const ordered = stages[first].values.flatMap((_, index) => restrictPaths({stage: first, outcome: index}));
    const pathY = (path: StagePath) => 57 + 45 * ordered.findIndex(candidate => samePath(path, candidate));
    const labelStyle = {paintOrder: 'stroke', stroke: '#f8fafc', strokeWidth: 3};
    const probabilityLabelY = (startX: number, startY: number, endX: number, endY: number, labelX: number) => {
        const slope = (endY - startY) / (endX - startX);
        return startY + slope * (labelX - startX) - 8 - 20 * Math.abs(slope);
    };
    const tree = mode === 'branches';
    return <svg viewBox="0 0 640 314" role="img" aria-label="Two-stage probability tree" data-role="two-stage-tree"
        className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50">
        <text x="228" y="24" textAnchor="middle" fill={blue} fontSize="14" fontWeight="bold">{stages[first].name}</text>
        <text x="491" y="24" textAnchor="middle" fill={blue} fontSize="14" fontWeight="bold">{stages[second].name}</text>
        <text x="17" y="174" fill={blue} fontSize="13" fontWeight="bold">Start</text>
        <circle cx="60" cy="169" r="4" fill={blue} />
        {stages[first].values.map((name, index) => {
            const paths = restrictPaths({stage: first, outcome: index});
            const groupY = paths.reduce((sum, path) => sum + pathY(path), 0) / paths.length;
            const groupFocus = paths.some(path => selectPath(path, filter, highlighted).focus);
            const groupKept = paths.some(path => selectPath(path, filter, highlighted).kept);
            return <g key={name}>
                <g opacity={groupKept ? 1 : .28}>
                    <path d={`M60 169L220 ${groupY}`} stroke={groupFocus ? teal : blue} strokeWidth={groupFocus ? 3.2 : 1.8} />
                    {tree && <text x="130" y={probabilityLabelY(60, 169, 220, groupY, 130)} textAnchor="middle" fill="#263f53"
                        fontSize="13" {...labelStyle}>{probabilityText(pathProbabilityRecords(data.counts, first, paths[0]!).prior)}</text>}
                    <circle cx="220" cy={groupY} r="4" fill={groupFocus ? teal : blue} />
                </g>
                {paths.map(path => {
                    const y = pathY(path);
                    const {kept, focus} = selectPath(path, filter, highlighted);
                    const probabilities = pathProbabilityRecords(data.counts, first, path);
                    return <g key={path.join('/')} data-path={path.join('/')} data-kept={kept} data-selected={focus} opacity={kept ? 1 : .24}>
                        <path d={`M220 ${groupY}L446 ${y}`} stroke={focus ? teal : blue} strokeWidth={focus ? 3.2 : 1.8} />
                        {tree && <text x="355" y={probabilityLabelY(220, groupY, 446, y, 355)} textAnchor="middle" fill="#263f53"
                            fontSize="13" {...labelStyle}>{probabilityText(probabilities.branch)}</text>}
                        <circle cx="446" cy={y} r={focus ? 5 : 3.5} fill={focus ? teal : blue} />
                        <text x="457" y={y + 4} fill="#263f53" fontSize="13" fontWeight={focus ? 'bold' : undefined}>
                            {stageValue(data, second, path[second])}
                        </text>
                        {!tree && <text x="594" y={y + 4} textAnchor="middle" fill={teal}
                            fontSize="13" fontWeight="bold">{probabilityText(probabilities.joint)}</text>}
                    </g>;
                })}
                <text x="229" y={groupY - (paths.length > 2 ? 28 : 16)} fill="#263f53" fontSize="13" fontWeight="bold"
                    opacity={groupKept ? 1 : .28} {...labelStyle}>{name}</text>
            </g>;
        })}
    </svg>;
}

function Table({data, first, mode, filter, highlighted}: Required<Pick<DisplayProps, 'first' | 'highlighted'>> &
    Pick<DisplayProps, 'data' | 'mode' | 'filter'>) {
    const stages = twoStageContexts[data.context].stages;
    const second = first === 0 ? 1 : 0;
    const total = countPaths(data.counts, modelPaths);
    const shares = mode === 'row-shares';
    return <table className="w-full border-collapse text-center text-sm" data-role="two-stage-table">
        <caption className="pb-2 text-left font-semibold">{shares ? 'Relative frequencies within each row' : 'Joint counts'}</caption>
        <thead className="bg-slate-100"><tr>
            <th scope="col" className={cell}>{stages[first].name} / {stages[second].name}</th>
            {stages[second].values.map(value => <th scope="col" key={value} className={cell}>{value}</th>)}
            <th scope="col" className={cell}>Total</th>
        </tr></thead>
        <tbody>{stages[first].values.map((name, index) => {
            const paths = restrictPaths({stage: first, outcome: index});
            const group = countPaths(data.counts, paths);
            return <tr key={name}>
                <th scope="row" className={cell}>{name}</th>
                {paths.map(path => {
                    const {kept, focus} = selectPath(path, filter, highlighted);
                    const count = jointCount(data.counts, path);
                    const selected = focus ? ' bg-emerald-200 font-semibold' : filter && kept ? ' bg-teal-50' : '';
                    return <td key={path.join('/')} data-path={path.join('/')} data-kept={kept} data-selected={focus}
                        className={cell + selected + (kept ? '' : ' bg-slate-50 text-slate-400')}>
                        {shares ? probabilityText([count, group]) : count}
                    </td>;
                })}
                <td className={cell}>{shares ? '1' : group}</td>
            </tr>;
        })}</tbody>
        <tfoot className="bg-slate-100"><tr>
            <th scope="row" className={cell}>Total</th>
            {stages[second].values.map((name, index) => {
                const count = countPaths(data.counts, restrictPaths({stage: second, outcome: index}));
                return <td key={name} className={cell}>{shares ? probabilityText([count, total]) : count}</td>;
            })}
            <td className={cell}>{shares ? '1' : total}</td>
        </tr></tfoot>
    </table>;
}

export function TwoStageDisplay({data, representation, mode, first = 0, filter, highlighted = []}: DisplayProps) {
    const props = {data, first, mode, filter, highlighted};
    return representation === 'tree' ? <Tree {...props} /> : <Table {...props} />;
}
