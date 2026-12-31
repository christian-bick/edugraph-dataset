import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RootIndexExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'root-index-explanation';
const numeral = (value: number): string => String(value).replace(/^-/, '−');

export function RootIndexExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!data || data.kind !== 'perfect-power-root' || (data.index !== 2 && data.index !== 3)
        || !isSafeInteger(data.radicand) || !isSafeInteger(data.value) || data.value ** data.index !== data.radicand
        || (data.index === 2 && data.value < 0)) {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact square or cube root with the proper sign.');
    }
    const {index, radicand, value} = data;
    const square = index === 2;
    const radical = `${square ? '√' : '∛'}${radicand < 0 ? `(${numeral(radicand)})` : numeral(radicand)}`;

    return <main className="w-[660px] max-w-full space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Explain the value of the radical</h1>
        <p className="rounded-lg bg-slate-100 p-4 text-3xl" data-role="radical">
            {radical}{isSolutionView && <> = {numeral(value)}</>}
        </p>
        {isSolutionView ? <section className="space-y-2" data-role="root-explanation">
            <p className="text-2xl" data-role="defining-power">
                {value < 0 ? `(${numeral(value)})` : numeral(value)}<sup>{index}</sup> = {numeral(radicand)}
            </p>
            <p>{square ? 'A square-root symbol has an unwritten index of 2. Squaring the root must give the number inside the radical.'
                : 'The index 3 asks for the cube. Cubing the root must give the number inside the radical.'}</p>
            <p data-role="root-sign">{square
                ? <>{value > 0 && `Both ${value} and ${numeral(-value)} have the same square. `}
                    The square-root symbol selects the nonnegative value.</>
                : value === 0 ? 'Zero cubed is zero. A nonzero number cubed stays nonzero.'
                    : value < 0 ? 'Three negative factors have a negative product, so this negative radicand has a negative cube root.'
                        : 'Three positive factors have a positive product, so this positive radicand has a positive cube root.'}</p>
        </section> : <p>Give the value and show the power that checks it. Explain what the root index tells you and why the value has that sign.</p>}
    </main>;
}

const RootIndexExplanation = withConfig(RootIndexExplanationViewSchema, RootIndexExplanationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<RootIndexExplanation payload={payload} />);
    };
}
