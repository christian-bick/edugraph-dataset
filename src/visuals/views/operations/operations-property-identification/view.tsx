import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ArithmeticPropertyProblem} from '../../../../types/problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {propertyNames, validateArithmeticProperty} from '../arithmetic-properties-helpers.ts';
import {PropertiesFrame} from '../arithmetic-properties-view.tsx';
import {
    type OperationsPropertyIdentificationViewConfig,
    OperationsPropertyIdentificationViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

const choices = [
    {law: 'commutative', text: 'The numbers change order.'},
    {law: 'associative', text: 'The parentheses group a different pair.'},
    {law: 'distributive', text: 'One factor is multiplied by each addend.'}
] as const;

function describeRelation(data: ArithmeticPropertyProblem): {left: string; right: string; evidence: string} {
    const {num1, num2, num3, propertyLaw} = data;
    if (propertyLaw === 'distributive') {
        return {
            left: `${num1} × (${num2} + ${num3})`,
            right: `(${num1} × ${num2}) + (${num1} × ${num3})`,
            evidence: `The factor ${num1} is multiplied by both ${num2} and ${num3}, and the two products are added.`
        };
    }

    const symbol = data.operation === 'addition' ? '+' : '×';
    if (propertyLaw === 'commutative') {
        return {
            left: `${num1} ${symbol} ${num2} ${symbol} ${num3}`,
            right: `${num3} ${symbol} ${num2} ${symbol} ${num1}`,
            evidence: `${num1} and ${num3} switch places while ${num2} stays in the middle.`
        };
    }
    return {
        left: `(${num1} ${symbol} ${num2}) ${symbol} ${num3}`,
        right: `${num1} ${symbol} (${num2} ${symbol} ${num3})`,
        evidence: `The parentheses group the first two numbers on the left and the last two on the right.`
    };
}

interface CoreProps {
    config: OperationsPropertyIdentificationViewConfig;
    payload: ViewRenderPayload<'operations-property-identification'>;
}

export function OperationsPropertyIdentificationCore({payload}: CoreProps) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateArithmeticProperty(data, 'operations-property-identification');
    const relation = describeRelation(data);
    const offset = (seed >>> 0) % choices.length;
    const orderedChoices = [...choices.slice(offset), ...choices.slice(0, offset)];

    return (
        <PropertiesFrame>
            <h1 className="text-center font-sans text-2xl font-bold text-slate-800">
                Which statement describes the change?
            </h1>
            <div className="mt-5 flex items-center justify-center gap-4 whitespace-nowrap rounded-xl bg-slate-50 px-5 py-5 font-mono text-2xl font-bold text-slate-800" data-role="equivalent-expressions">
                <span>{relation.left}</span><span>=</span><span>{relation.right}</span>
            </div>
            <ul className="mt-5 flex w-full max-w-[480px] flex-col gap-2">
                {orderedChoices.map(({law, text}) => {
                    const selected = isSolutionView && law === data.propertyLaw;
                    return (
                        <li key={law} data-option={law} data-selected={selected || undefined}
                            className={`rounded-lg border px-4 py-2.5 font-sans text-base ${selected
                                ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                                : 'border-slate-300 text-slate-700'}`}>
                            {selected && <span className="mr-2" aria-label="Correct choice">✓</span>}{text}
                        </li>
                    );
                })}
            </ul>
            {isSolutionView && (
                <p className="mt-4 max-w-[480px] font-sans text-base leading-relaxed text-emerald-900">
                    <strong>{propertyNames[data.propertyLaw]}.</strong> {relation.evidence}
                </p>
            )}
        </PropertiesFrame>
    );
}

export const OperationsPropertyIdentification = withConfig(
    OperationsPropertyIdentificationViewSchema, OperationsPropertyIdentificationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<'operations-property-identification'>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsPropertyIdentification payload={payload} />);
    };
}
