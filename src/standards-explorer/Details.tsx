import {ConceptBadges, CoverageBadges, CoverageModuleBadges} from './Badges.tsx';
import {findReleasedSamples, getCoverageModules, getLabelSets, intersectLabels, permutationMatched, sourcePath, type ResultRow} from './model.ts';
import {useExplorerView} from './ExplorerView.tsx';
import {SampleLauncher} from './SampleViewer.tsx';
import {selectCoverageAssetIndex, useExplorerStore} from './store.ts';
import {MappingExplanation, TaskDetails} from './Tasks.tsx';
import type {StandardCoverage} from './types.ts';
import type {SourceNode, StandardsHierarchy} from '../types/standards.ts';

function Mapping({standard, coverage}: {standard: ResultRow; coverage: StandardCoverage}) {
    const index = useExplorerStore(selectCoverageAssetIndex);
    const modules = getCoverageModules(coverage, index);
    const sets = getLabelSets(coverage);
    const common = intersectLabels(sets);
    return (
        <>
            <MappingExplanation coverage={coverage}/>
            {!!coverage.authored?.length && (
                <details className="text-xs leading-5">
                    <summary className="cursor-pointer font-semibold text-brand">Competencies · {coverage.authored.length}</summary>
                    {coverage.authored.map(({definition, disposition, permutations}, i) => (
                        <div key={i} className="border-b border-line py-2">
                            <div className="font-mono">{definition}</div>
                            <div className="text-muted">
                                {disposition === 'beyondScope' ? 'Beyond scope' : disposition}
                                {!!permutations.length && ' · ' + permutations.length + (permutations.length === 1 ? ' permutation' : ' permutations')}
                            </div>
                        </div>
                    ))}
                </details>
            )}
            {modules.length > 0 && (
                <section>
                    <h4 className="eyebrow mb-3">Mapping</h4>
                    <div className="flex flex-wrap gap-1.5">
                        <CoverageModuleBadges modules={modules}/>
                    </div>
                </section>
            )}
            {sets.length > 0 && (
                <>
                    <section>
                        <h4 className="eyebrow mb-3">Common labels</h4>
                        <div className="flex flex-wrap gap-1.5">
                            <ConceptBadges labels={common} coverage={coverage} emptyText="No labels shared by every permutation"/>
                        </div>
                    </section>
                    <section>
                        <h4 className="eyebrow mb-2">Label permutations · {sets.length}</h4>
                        {sets.map((labels, i) => (
                            <div key={i} className="flex items-center justify-between gap-2 border-b border-line py-3">
                                <div className="flex min-w-0 flex-wrap gap-1.5">
                                    <ConceptBadges coverage={coverage} labels={labels.filter(label => !common.includes(label))} emptyText="Only common labels"/>
                                </div>
                                {!permutationMatched(coverage, i) ? <span className="text-xs text-muted">Pending</span>
                                    : index && <SampleLauncher index={index} standard={standard} coverage={coverage}
                                        labels={labels} samples={findReleasedSamples(index, labels)}
                                        ariaLabel={`Preview samples for permutation ${i + 1}`}/>}
                            </div>
                        ))}
                    </section>
                </>
            )}
        </>
    );
}

function SourceDetails({hierarchy, item}: {hierarchy: StandardsHierarchy; item: SourceNode}) {
    const select = useExplorerStore(state => state.setActiveStandard);
    const {visible} = useExplorerView();
    const {edition, level, alternative, demandBand} = item.applicability;
    const path = sourcePath(hierarchy, item.id).slice(0, -1);
    const related = item.connections?.related ?? [];
    return (
        <section className="space-y-3 text-xs leading-5 text-muted">
            <h4 className="eyebrow">Source · {edition}</h4>
            <ol className="space-y-1 border-l-2 border-line pl-3">
                {path.map(node => (
                    <li key={node.id}><span className="font-mono font-medium text-ink">{node.notation}</span> {node.description}</li>
                ))}
            </ol>
            {(level || alternative || demandBand) && <p className="font-medium text-ink">
                {[level === 'advanced' ? 'Advanced only' : level && 'Both levels',
                    alternative && 'Alternative ' + alternative, demandBand].filter(Boolean).join(' · ')}
            </p>}
            {item.sourceId?.startsWith('https://w3id.org/iqb/') &&
                <a className="block text-brand underline" href={item.sourceId} target="_blank" rel="noreferrer">
                    IQB · {item.sourceId}
                </a>}
            {related.length > 0 && <div>
                <h4 className="eyebrow">Related requirements</h4>
                {related.filter(id => visible.has(id)).map(id => (
                    <button className="block py-1 text-left text-brand underline" key={id} onClick={() => select(id)}>
                        {hierarchy.nodes[id].notation} {hierarchy.nodes[id].description}
                    </button>
                ))}
            </div>}
        </section>
    );
}

function StandardDetails({id}: {id: string}) {
    const hierarchy = useExplorerStore(state => state.hierarchy);
    const item = hierarchy?.nodes[id];
    const standard = useExplorerStore(state => item ?? state.standardsMap[id]);
    const select = useExplorerStore(state => state.setActiveStandard);
    const {visible} = useExplorerView();
    const coverage = useExplorerStore(state => state.coverageData?.coverage[id]);
    if (!standard || !visible.has(id)) return <p className="p-5 text-sm text-muted">This standard is unavailable in this selection.</p>;
    const kmk = hierarchy?.standard === 'kmk';
    return (
        <div className="space-y-6 p-5 xl:p-6">
            <div className="space-y-3 border-b border-line pb-5">
                <h3 className="font-mono text-lg font-bold text-brand">{kmk && item ? item.applicability.stage + ' ' + item.notation : standard.id}</h3>
                {kmk && <p className="font-mono text-xs text-muted">{standard.id}</p>}
                {coverage && <CoverageBadges coverage={coverage}/>}
                <p className="text-sm leading-relaxed">{standard.description}</p>
            </div>
            {coverage ? <Mapping coverage={coverage} standard={standard}/> : item && hierarchy ? (
                <section>
                    <h4 className="eyebrow mb-2">{kmk ? 'In this group' : 'Substandards'}</h4>
                    {item.children.filter(child => visible.has(child)).map(child => (
                        <button className="block w-full border-b border-line py-2 text-left text-xs leading-5 text-brand hover:underline"
                            key={child} onClick={() => select(child)}>
                            {hierarchy.nodes[child].notation} {hierarchy.nodes[child].description}
                        </button>
                    ))}
                </section>
            ) : <p className="text-sm text-muted">Select a substandard to see its coverage and sample images.</p>}
            {item && hierarchy && <SourceDetails hierarchy={hierarchy} item={item}/>}
        </div>
    );
}

export function Details() {
    const selected = useExplorerStore(state => state.activeStandardId);
    return selected ? <StandardDetails id={selected}/> : <TaskDetails/>;
}
