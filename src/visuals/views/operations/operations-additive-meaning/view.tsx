import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAdditiveChangeProblem} from '../../../../types/problem-guards/additive-change.ts';
import {WoodenCounter} from '../../../components/WoodenCounter.tsx';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type OperationsAdditiveMeaningViewConfig, OperationsAdditiveMeaningViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-additive-meaning';

function Counters({ids, changed, title, group}: {
    ids: readonly number[];
    changed: ReadonlySet<number>;
    title: string;
    group: 'initial' | 'change' | 'result';
}) {
    return (
        <figure className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3" data-role={`counter-group-${group}`}>
            <figcaption className="mb-2 text-center text-sm font-bold text-slate-800">{title}</figcaption>
            <ul className="flex min-h-[76px] flex-wrap content-center justify-center gap-0.5">
                {ids.map(id => (
                    <li key={id} data-object-id={id}>
                        <WoodenCounter shape="circle" color={changed.has(id) ? 'red' : 'blue'} size={38} />
                    </li>
                ))}
            </ul>
        </figure>
    );
}

export function OperationsAdditiveMeaningCore({payload}: {
    config: OperationsAdditiveMeaningViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'initialObjectIds', 'changedObjectIds', 'resultObjectIds']);
    if (!isAdditiveChangeProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one consistent change with identifiable counters in each group.');
    }

    const {initialObjectIds, changedObjectIds, resultObjectIds} = data;
    const changed = new Set(changedObjectIds);
    const addition = data.operation === 'addition';
    const verb = addition ? 'added' : 'removed';
    const equation = `${initialObjectIds.length} ${addition ? '+' : '−'} ${changedObjectIds.length} = ${resultObjectIds.length}`;

    return (
        <main className="w-[810px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <div className="grid grid-cols-3 items-stretch gap-3" aria-label="Change to the collection">
                <Counters title="Before" ids={initialObjectIds} changed={changed} group="initial" />
                <Counters title={addition ? 'Counters added' : 'Counters removed'} ids={changedObjectIds} changed={changed} group="change" />
                <Counters title="After" ids={resultObjectIds} changed={changed} group="result" />
            </div>
            <p className="text-center font-mono text-3xl font-bold" data-role="complete-additive-equation">{equation}</p>
            {isSolutionView ? (
                <ul className="space-y-1 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950" data-role="additive-interpretation">
                    <li><strong>{initialObjectIds.length}</strong> is the number of counters in the starting group.</li>
                    <li><strong>{changedObjectIds.length}</strong> is the number of counters {verb}.</li>
                    <li><strong>{resultObjectIds.length}</strong> is the number of counters in the group after the change.</li>
                </ul>
            ) : (
                <p className="text-center text-lg font-semibold">What does each number in the equation represent in the counter change? Explain in words.</p>
            )}
        </main>
    );
}

export const OperationsAdditiveMeaning = withConfig(OperationsAdditiveMeaningViewSchema, OperationsAdditiveMeaningCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsAdditiveMeaning payload={payload} />);
    };
}
