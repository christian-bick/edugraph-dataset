import {ConceptBadges, CoverageBadges, CoverageModuleBadges} from './Badges.tsx';
import {findReleasedSamples, getCoverageModules, getLabelSets, intersectLabels} from './model.ts';
import {SampleLauncher} from './SampleViewer.tsx';
import {selectCoverageAssetIndex, useExplorerStore} from './store.ts';
import {MappingExplanation, TaskDetails} from './Tasks.tsx';
import type {StandardCoverage, StandardNode} from './types.ts';

function Mapping({standard, coverage}: {standard: StandardNode; coverage: StandardCoverage}) {
    const index = useExplorerStore(selectCoverageAssetIndex);
    const modules = getCoverageModules(coverage, index);
    const sets = getLabelSets(coverage);
    const common = intersectLabels(sets);
    return (
        <>
            <MappingExplanation coverage={coverage}/>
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
                                {i >= coverage.competencies.length ? <span className="text-xs text-muted">Pending</span>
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
    const standard = useExplorerStore(state => state.standardsMap[id]);
    const coverage = useExplorerStore(state => state.coverageData?.coverage[id]);
    if (!standard) return <p className="p-5 text-sm text-muted">This standard is unavailable in this snapshot.</p>;
    return (
        <div className="space-y-6 p-5 xl:p-6">
            <div className="space-y-3 border-b border-line pb-5">
                <h3 className="font-mono text-lg font-bold text-brand">{standard.id}</h3>
                {coverage && <CoverageBadges coverage={coverage}/>}
                <p className="text-sm leading-relaxed">{standard.description}</p>
            </div>
            {coverage ? <Mapping coverage={coverage} standard={standard}/>
                : <p className="text-sm text-muted">Select a substandard to see its coverage and sample images.</p>}
        </div>
    );
}

export function Details() {
    const selected = useExplorerStore(state => state.activeStandardId);
    return selected ? <StandardDetails id={selected}/> : <TaskDetails/>;
}
