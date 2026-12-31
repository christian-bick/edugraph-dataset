import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ScientificExercise, ScientificValueDisplay} from '../scientific-notation-exercises.tsx';
import {type ScientificContextFormChoiceViewConfig, ScientificContextFormChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scientific-context-form-choice';

export function ScientificContextFormChoiceCore({payload}: {
    config: ScientificContextFormChoiceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    if (data.kind !== 'scientific-calculator' || (data.purpose !== 'scale-comparison' && data.purpose !== 'direct-entry')) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact magnitude and a stated purpose for its notation.');
    }
    const {value} = data;
    const compact = data.purpose === 'scale-comparison';
    const scientific = <ScientificValueDisplay number={value} />;
    const ordinary = <span className="tabular-nums">{value.decimal}</span>;

    return <ScientificExercise prompt="Choose ordinary decimal or scientific notation for this purpose. Write the exact value in your chosen form and explain your choice."
        givens={<>
            <p>{compact
                ? 'A comparison chart puts measurements of very different sizes side by side. There is little space, and readers need to see the size of each power of ten.'
                : 'A measurement form takes an exact reading. Its entry box accepts digits and a decimal point, with no exponent control.'}</p>
            <p className="text-2xl font-semibold" data-role="recorded-magnitude">Recorded value: {compact ? ordinary : scientific}</p>
        </>}
        work={isSolutionView && <>
            <p className="text-2xl font-bold" data-role="chosen-notation">{compact ? scientific : ordinary}</p>
            <p>{ordinary} = {scientific}</p>
            <p>{compact
                ? 'Scientific notation uses fewer digits on the chart and exposes the exponent for comparing scales.'
                : 'Ordinary decimal notation fits the entry box and gives the exact reading directly.'}</p>
        </>} />;
}

const ScientificContextFormChoice = withConfig(ScientificContextFormChoiceViewSchema, ScientificContextFormChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ScientificContextFormChoice payload={payload} />);
    };
}
