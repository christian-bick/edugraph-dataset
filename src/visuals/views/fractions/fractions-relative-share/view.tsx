import {createRoot} from 'react-dom/client';
import type {FractionReferenceQuantity} from '../../../../types/fraction-reference-quantities.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFractionReferenceQuantitiesProblem} from '../../../../types/problem-guards/fraction-reference-quantities.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {QuotientFraction} from '../../numbers/quotient-fraction.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {FractionsRelativeShareViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'fractions-relative-share';

function CounterCollection({title, quantity, denominator}: {
    title: string;
    quantity: FractionReferenceQuantity;
    denominator: number;
}) {
    return (
        <section className="space-y-2 rounded-lg border border-slate-300 p-3" aria-label={title} data-role="counter-collection">
            <h2 className="font-semibold">{title}</h2>
            <div className="grid gap-1" style={{gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))`}}>
                {Array.from({length: denominator}, (_, group) => {
                    const selected = group < quantity.selectedParts[0];
                    return <div key={group} className="grid grid-cols-2 content-start justify-items-center gap-1 rounded border border-slate-300 bg-slate-50 p-1"
                        data-role="equal-group">
                        {Array.from({length: quantity.partSize}, (_, token) => (
                            <span key={token} data-counter="" data-selected={selected || undefined}
                                className={`size-3 rounded-full border ${selected ? 'border-emerald-800 bg-emerald-500' : 'border-slate-500 bg-white'}`} />
                        ))}
                    </div>;
                })}
            </div>
            <p className="flex items-center gap-2">
                Share selected <QuotientFraction numerator={quantity.selectedSize} denominator={quantity.wholeSize} />
            </p>
        </section>
    );
}

export function FractionsRelativeShareCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'numerator', 'denominator', 'quantities']);
    if (!isFractionReferenceQuantitiesProblem(data) || data.profile !== 'compare-collections') {
        throw new ViewValidationError(VIEW_ID, 'Expected two scaled collections with equal fractional shares.');
    }

    const {numerator, denominator, scaleFactor, quantities: [first, second]} = data;
    return (
        <ExerciseCard title="Compare the shares selected">
            <p>The green counters are selected.</p>
            <div className="grid gap-3 min-[560px]:grid-cols-2">
                <CounterCollection title="Collection A" quantity={first} denominator={denominator} />
                <CounterCollection title="Collection B" quantity={second} denominator={denominator} />
            </div>
            {isSolutionView ? (
                <WorkedAnswer>
                    <p>Collection A has {first.selectedSize} selected out of {first.wholeSize}. Collection B has
                        {' '}{second.selectedSize} selected out of {second.wholeSize}.</p>
                    <p>Each collection is split into {denominator} equal groups, with {numerator} groups selected.
                        Collection B has {scaleFactor} times as many counters in each group. Both the selected count
                        and the total grow by that same factor.</p>
                    <p className="flex flex-wrap items-center gap-2 text-xl" data-role="equal-shares">
                        <QuotientFraction numerator={first.selectedSize} denominator={first.wholeSize} />
                        <span>=</span>
                        <QuotientFraction numerator={second.selectedSize} denominator={second.wholeSize} />
                        <span>=</span>
                        <QuotientFraction numerator={numerator} denominator={denominator} />
                    </p>
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">Is the same share selected in both collections? Explain how each selected count
                    relates to its own total.</p>
            )}
        </ExerciseCard>
    );
}

export const FractionsRelativeShare = withConfig(FractionsRelativeShareViewSchema, FractionsRelativeShareCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FractionsRelativeShare payload={payload} />);
    };
}
