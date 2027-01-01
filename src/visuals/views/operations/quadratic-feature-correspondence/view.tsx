import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isQuadraticFeatureRecordsProblem} from '../../../../types/problem-guards/quadratic-feature-records.ts';
import {quadraticFeatureRow} from '../../../../types/quadratic-feature-records.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {QuadraticFeatureGraph, QuadraticFeatureTable, quadraticFactoredFormula, quadraticVertexFormula, signed} from '../quadratic-feature-record-displays.tsx';
import {QuadraticFeatureCorrespondenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'quadratic-feature-correspondence';
type Payload = ViewRenderPayload<typeof VIEW_ID>;

export function QuadraticFeatureCorrespondenceCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isQuadraticFeatureRecordsProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one quadratic with verified common features.');
    const {vertex, scale, zeros, feature} = data;
    const focus = feature === 'zeros' ? zeros.map(x => quadraticFeatureRow(data, x)) : [vertex];
    const label = feature === 'zeros' ? 'Zero' : 'Turning point';
    const turning = scale > 0 ? 'minimum' : 'maximum';
    return <ExerciseCard title={feature === 'zeros' ? 'Connect the zeros' : 'Connect the turning point'}>
        <p className="font-semibold" data-role="given-quadratic">{feature === 'zeros' ? quadraticFactoredFormula(data) : quadraticVertexFormula(data)}</p>
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <QuadraticFeatureGraph data={data} marks={isSolutionView ? focus : []} labelPoints={isSolutionView} />
            <QuadraticFeatureTable data={data} describe={isSolutionView ? x => focus.some(mark => mark.x === x) ? label : undefined : undefined} />
        </div>
        <p>Use the expression to identify {feature === 'zeros' ? 'the zero inputs' : 'the turning point'}.
            Mark the corresponding graph locations and table rows. Explain why all three forms show the same feature.</p>
        {isSolutionView && <WorkedAnswer>
            {feature === 'zeros'
                ? <p>The product is zero when either variable factor is zero, at x = {signed(zeros[0])} or x = {signed(zeros[1])}.
                    At both inputs the table gives f(x) = 0. The marked graph points lie on the x-axis at those inputs.</p>
                : <p>The square is zero at x = {signed(vertex.x)}, so the vertex has output {signed(vertex.y)}.
                    The coefficient is {scale > 0 ? 'positive' : 'negative'}, which makes this the {turning}.
                    The table row at that input and the highlighted turn on the graph show the same point.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(QuadraticFeatureCorrespondenceViewSchema, QuadraticFeatureCorrespondenceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
