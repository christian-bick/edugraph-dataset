import {useId, useState, type KeyboardEvent} from 'react';
import type {StandardKey, StandardsDimension} from '../types/standards.ts';
import {useExplorerStore} from './store.ts';
import {Icon} from './Icon.tsx';
import germany from './flags/de.svg';
import usa from './flags/us.svg';

// Keep both choices available on releases that predate the catalog.
const standards = {
    ccss: {country: 'United States', flag: usa, name: 'Common Core State Standards'},
    kmk: {country: 'Germany', flag: germany, name: 'Bildungsstandards der KMK'}
};
const keys = Object.keys(standards) as StandardKey[];

function Flag({standard}: {standard: StandardKey}) {
    return <img alt="" src={standards[standard].flag}
        className="h-[15px] w-[25px] shrink-0 rounded-[3px] object-cover ring-1 ring-black/10"/>;
}

export function StandardPicker() {
    const standard = useExplorerStore(state => state.standard);
    const dimension = useExplorerStore(state => state.dimension);
    const select = useExplorerStore(state => state.setStandard);
    const bundles = useExplorerStore(state => state.catalog?.bundles) ?? [];
    const dimensions = bundles.filter(entry => entry.standard === standard);
    const name = (key: StandardKey) =>
        bundles.find(entry => entry.standard === key)?.displayName ?? standards[key].name;
    const list = useId();
    const [active, setActive] = useState<StandardKey | null>(null);

    function choose(key: StandardKey) {
        setActive(null);
        if (key !== standard) void select(key);
    }

    function navigate(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.ctrlKey || event.metaKey) return;
        const {key} = event;
        if (key === 'Escape' && active) {
            event.stopPropagation();
            setActive(null);
        } else if (key === 'ArrowDown' || key === 'ArrowUp') {
            const step = key === 'ArrowDown' ? 1 : -1;
            setActive(active ? keys[(keys.indexOf(active) + step + keys.length) % keys.length] : standard);
        } else if (key === 'Home' || key === 'End') {
            setActive(keys[key === 'Home' ? 0 : keys.length - 1]);
        } else if (active && (key === 'Enter' || key === ' ')) {
            choose(active);
        } else {
            const match = keys.find(item => item[0] === key.toLowerCase());
            if (!match) return;
            setActive(match);
        }
        event.preventDefault();
    }

    return (
        <div className="relative flex min-w-0 items-center gap-2">
            <button type="button" role="combobox" aria-label="Standard" title={name(standard)}
                aria-controls={list} aria-expanded={!!active} aria-activedescendant={active ? list + active : undefined}
                onClick={event => {
                    event.currentTarget.focus();
                    setActive(active ? null : standard);
                }}
                onBlur={() => setActive(null)} onKeyDown={navigate}
                className="flex h-10 items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-[13px] shadow-xs hover:border-brand/50 hover:bg-canvas aria-expanded:border-brand aria-expanded:ring-2 aria-expanded:ring-brand/10">
                <Flag standard={standard}/>
                <span className="font-semibold">{standard.toUpperCase()}</span>
                <span className="hidden text-muted min-[27rem]:inline">{standards[standard].country}</span>
                <Icon name="chevron-down" size={16} className={active ? 'rotate-180 text-brand' : 'text-muted'}/>
            </button>
            <ul id={list} role="listbox" aria-label="Standard" hidden={!active}
                onMouseDown={event => event.preventDefault()}
                className="absolute top-full left-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] space-y-1 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
                {keys.map(key => (
                    <li key={key} id={list + key} role="option" aria-selected={standard === key}
                        onPointerMove={() => setActive(key)} onClick={() => choose(key)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${active === key ? 'bg-brand-soft' : ''}`}>
                        <Flag standard={key}/>
                        <div className="flex-1 text-[13px]">
                            <span className="font-semibold">{key.toUpperCase()}</span>
                            <span className="ml-2 text-muted">{standards[key].country}</span>
                            <div className="mt-0.5 text-xs leading-4 text-muted">{name(key)}</div>
                        </div>
                        {standard === key && <Icon name="check" size={18} className="text-brand"/>}
                    </li>
                ))}
            </ul>
            {dimensions.length > 1 && <select className="picker capitalize" aria-label="Dimension" value={dimension}
                onChange={event => void select(standard, event.target.value as StandardsDimension)}>
                {dimensions.map(entry => <option key={entry.dimension} value={entry.dimension}>{entry.dimension}</option>)}
            </select>}
        </div>
    );
}
