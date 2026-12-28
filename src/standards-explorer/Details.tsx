import {ConceptBadges, CoverageBadges} from './Badges.tsx';
import {findReleasedSamples, getLabelSets, intersectLabels, permutationMatched, type ResultRow} from './model.ts';
import {useExplorerView} from './ExplorerView.tsx';
import {SampleLauncher} from './SampleViewer.tsx';
import {selectCoverageAssetIndex, useExplorerStore} from './store.ts';
import {MappingExplanation, TaskDetails} from './Tasks.tsx';
import type {StandardCoverage} from './types.ts';

function CoverageDetails({standard, coverage}: {standard: ResultRow; coverage: StandardCoverage}) {
    const index = useExplorerStore(selectCoverageAssetIndex);
    const sets = getLabelSets(coverage);
    const common = intersectLabels(sets);
    return (
        <>
            <MappingExplanation coverage={coverage}/>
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
            {coverage ? <CoverageDetails coverage={coverage} standard={standard}/> : item && hierarchy ? (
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
        </div>
    );
}

export function Details() {
    const selected = useExplorerStore(state => state.activeStandardId);
    return selected ? <StandardDetails id={selected}/> : <TaskDetails/>;
}
