import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray} from '../../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {TermStrip} from '../pattern-explanation-view.tsx';
import {isValidRecurrence, recurrenceRule} from '../pattern-table-helpers.ts';
import {type OperationsPatternRuleDescriptionViewConfig, OperationsPatternRuleDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-pattern-rule-description';

export function OperationsPatternRuleDescriptionCore({payload}: {
    config: OperationsPatternRuleDescriptionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'recurrence', 'terms', 'emergentFeature']);
    const {recurrence, terms} = data;
    if (data.kind !== 'recurrence' || (recurrence.kind !== 'add-constant' && recurrence.kind !== 'multiply-constant')
        || data.selectedTermIndex !== undefined || data.lawWitness !== undefined || !isDenseArray(terms) || !isValidRecurrence(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one complete additive or multiplicative recurrence with exact adjacent terms.');
    }

    const symbol = recurrence.kind === 'add-constant' ? '+' : '×';
    return (
        <main className="w-[900px] max-w-full rounded-2xl bg-white p-7 font-sans text-slate-900">
            {!isSolutionView && (
                <p className="text-center text-xl font-bold">In words, describe a rule that takes each term to the next.</p>
            )}
            <TermStrip data={data} hiddenIndex={null} />
            {isSolutionView && (
                <div className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-5 py-4 text-emerald-950" data-role="written-pattern-rule">
                    <p className="text-center text-lg font-bold">{recurrenceRule(data)}</p>
                    <ol className="mt-3 flex flex-wrap justify-center gap-2 text-center font-mono text-base font-semibold" aria-label="Check each transition">
                        {terms.slice(1).map((term, index) => (
                            <li className="rounded-md border border-emerald-200 bg-white px-3 py-1.5" key={index} data-role="transition-check">
                                {`${terms[index]} ${symbol} ${recurrence.operand} = ${term}`}
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </main>
    );
}

export const OperationsPatternRuleDescription = withConfig(OperationsPatternRuleDescriptionViewSchema, OperationsPatternRuleDescriptionCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsPatternRuleDescription payload={payload} />);
        }
    };
}
