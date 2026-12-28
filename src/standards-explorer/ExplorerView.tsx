import {createContext, useContext, useMemo, type ReactNode} from 'react';
import {hierarchyView, legacyView, type ExplorerView} from './model.ts';
import {useExplorerStore} from './store.ts';

const View = createContext<ExplorerView | null>(null);

/** Search, selection and sample requests leave the projected tree and all row identities intact. */
export function ExplorerViewProvider({children}: {children: ReactNode}) {
    const hierarchy = useExplorerStore(state => state.hierarchy);
    const course = useExplorerStore(state => state.course);
    const tree = useExplorerStore(state => state.gradesTree);
    const map = useExplorerStore(state => state.standardsMap);
    const data = useExplorerStore(state => state.coverageData);
    const view = useMemo(() => {
        if (!data) return null;
        return hierarchy ? hierarchyView(hierarchy, data, course) : legacyView(tree, map, data);
    }, [hierarchy, course, tree, map, data]);
    return <View.Provider value={view}>{children}</View.Provider>;
}

export function useExplorerView() {
    const view = useContext(View);
    if (!view) throw new Error('Explorer data is unavailable.');
    return view;
}

export function useActiveStage() {
    const {stages} = useExplorerView();
    const active = useExplorerStore(state => state.activeGrade);
    return stages.find(stage => stage.key === active) ?? stages[0];
}
