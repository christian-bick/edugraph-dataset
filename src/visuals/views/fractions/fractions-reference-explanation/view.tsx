import {createRoot} from 'react-dom/client';
import type {FractionReferenceQuantity} from '../../../../types/fraction-reference-quantities.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFractionReferenceQuantitiesProblem} from '../../../../types/problem-guards/fraction-reference-quantities.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {QuotientFraction} from '../../numbers/quotient-fraction.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {FractionsReferenceExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'fractions-reference-explanation';

function PaperStrips({quantity, denominator, longest, title, showSelection}: {
    quantity: FractionReferenceQuantity;
    denominator: number;
    longest: number;
    title: string;
    showSelection: boolean;
}) {
    return (
        <section className="space-y-2" aria-label={title}>
            <h2 className="font-semibold">{title} · {quantity.wholeSize} cm{quantity.selectedParts.length > 1 && ' each'}</h2>
            {quantity.selectedParts.map((count, copy) => (
                <div key={copy} data-role="reference-strip" data-whole-size={quantity.wholeSize}
                    className="grid overflow-hidden rounded border-2 border-slate-600"
                    style={{width: `${100 * quantity.wholeSize / longest}%`, gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))`}}>
                    {Array.from({length: denominator}, (_, index) => {
                        const selected = showSelection && index < count;
                        return <div key={index} data-part="" data-selected={selected || undefined}
                            className={`h-9 border-slate-500 [&:not(:last-child)]:border-r ${selected ? 'bg-emerald-500' : 'bg-slate-50'}`} />;
                    })}
                </div>
            ))}
        </section>
    );
}

export function FractionsReferenceExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'numerator', 'denominator', 'quantities']);
    if (!isFractionReferenceQuantitiesProblem(data) || data.profile === 'compare-collections') {
        throw new ViewValidationError(VIEW_ID, 'Expected one or more equal-part paper strips with a valid reference fraction.');
    }

    const {profile, quantities, numerator, denominator} = data;
    const [first, second] = quantities;
    const longest = Math.max(...quantities.map(quantity => quantity.wholeSize));
    const compare = profile === 'compare-whole-sizes';
    const several = profile === 'across-wholes';
    return (
        <ExerciseCard title="Explain the fraction of a whole">
            <p>
                {`Use ${compare ? 'each strip' : several ? 'the equal strips' : 'the strip'} to show `}
                <QuotientFraction numerator={numerator} denominator={denominator} />.
            </p>
            {quantities.map((quantity, index) => <PaperStrips key={index} quantity={quantity} denominator={denominator}
                longest={longest} showSelection={isSolutionView}
                title={compare ? (index === 0 ? 'Strip A' : 'Strip B') : several ? 'Equal strips' : 'Paper strip'} />)}
            {isSolutionView ? (
                <WorkedAnswer>
                    <p>One full strip is one whole. The denominator, {denominator}, counts the equal pieces in one strip.
                        The numerator, {numerator}, counts the pieces taken.</p>
                    {compare && second ? (
                        <p data-role="selected-length-comparison">The selected pieces measure {first.selectedSize} cm on strip A
                            and {second.selectedSize} cm on strip B. The fraction stays the same, but the whole and each piece
                            have different lengths.</p>
                    ) : several ? (
                        <p data-role="across-wholes-explanation">The selection takes all {denominator} pieces of one full strip
                            and {first.selectedParts[1]} more from the next equal strip.</p>
                    ) : (
                        <p data-role="selected-length">Each piece is {first.partSize} cm long. The selected pieces measure {first.selectedSize} cm.</p>
                    )}
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">Describe which pieces you would take. What is one whole, and what does each
                    number in the fraction count?
                    {compare && ' Explain why the two chosen lengths would differ.'}
                    {several && ' How many complete strips would you take?'}
                </p>
            )}
        </ExerciseCard>
    );
}

export const FractionsReferenceExplanation = withConfig(FractionsReferenceExplanationViewSchema, FractionsReferenceExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FractionsReferenceExplanation payload={payload} />);
    };
}
