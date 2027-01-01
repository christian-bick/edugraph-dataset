import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {benchmarkRange, benchmarkUnit} from '../measurement-benchmark-format.tsx';
import {MeasureUnitRepresentativeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'measure-unit-representative';
type Payload = ViewRenderPayload<typeof id>;

export function MeasureUnitRepresentativeCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['unit', 'alternatives', 'representative']);
    const name = benchmarkUnit[data.unit];
    return <ExerciseCard title={`Choose a reference for one ${name}`}>
        <p>Which familiar example is closest to <strong>1 {data.unit}</strong>? Estimate each example and explain your choice.</p>
        <ul className="space-y-2">
            {data.alternatives.map(example => <li key={example.name} className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2">{example.name}</li>)}
        </ul>
        {payload.isSolutionView && <WorkedAnswer>
            <p>A useful reference is <strong>{data.representative.name}</strong>. It is about {benchmarkRange(data.representative, data.unit)}, close to 1 {data.unit}.</p>
            <ul className="list-disc pl-5">{data.alternatives.filter(example => example.name !== data.representative.name).map(example => <li key={example.name}>
                {example.name} is about {benchmarkRange(example, data.unit)}, {example.high < 1 ? 'much smaller' : 'much larger'} than one {name}.
            </li>)}</ul>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(MeasureUnitRepresentativeViewSchema, MeasureUnitRepresentativeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
