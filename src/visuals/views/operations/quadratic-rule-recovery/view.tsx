import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isQuadraticFeatureRecordsProblem} from '../../../../types/problem-guards/quadratic-feature-records.ts';
import {quadraticFeatureRow} from '../../../../types/quadratic-feature-records.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {QuadraticFeatureGraph, QuadraticFeatureTable, quadraticVertexFormula, signed} from '../quadratic-feature-record-displays.tsx';
import {type QuadraticRuleRecoveryViewConfig, QuadraticRuleRecoveryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'quadratic-rule-recovery';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const inParens = (number: number): string => number < 0 ? '(' + signed(number) + ')' : signed(number);

export function QuadraticRuleRecoveryCore({payload, config}: {payload: Payload; config: QuadraticRuleRecoveryViewConfig}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isQuadraticFeatureRecordsProblem(data) || data.feature !== 'extremum' || !config.source) {
        throw new ViewValidationError(VIEW_ID, 'Expected a quadratic vertex and two independent observations in a resolved source format.');
    }
    const {vertex, scale, scaleInput, verificationInput} = data;
    const observed = quadraticFeatureRow(data, scaleInput);
    const check = quadraticFeatureRow(data, verificationInput);
    const distance = scaleInput - vertex.x;
    const checkDistance = verificationInput - vertex.x;
    const describe = (x: number) => x === vertex.x ? 'Vertex' : x === scaleInput ? 'Find the scale'
        : x === verificationInput ? 'Verify the rule' : undefined;
    return <ExerciseCard title="Recover the quadratic rule">
        <p>The rule has vertex form f(x) = a(x − h)² + k.</p>
        {config.source === 'table' ? <div className="max-w-[530px]"><QuadraticFeatureTable data={data} describe={describe} /></div>
            : <QuadraticFeatureGraph data={data} marks={[vertex, observed, check]} labelPoints />}
        <p>Read the vertex. Use the observation at x = {signed(scaleInput)} to find a and write the rule.
            Verify it against the observation at x = {signed(verificationInput)}.</p>
        {isSolutionView && <WorkedAnswer>
            <p>The vertex is ({signed(vertex.x)}, {signed(vertex.y)}), so h = {signed(vertex.x)} and k = {signed(vertex.y)}.</p>
            <p>a = (f(x) − k) ÷ (x − h)². Using x = {signed(observed.x)} gives
                {' '}({signed(observed.y)} − {inParens(vertex.y)}) ÷ {inParens(distance)}² = {signed(scale)}.</p>
            <p className="font-semibold" data-role="recovered-rule">{quadraticVertexFormula(data)}</p>
            <p>Check x = {signed(check.x)}: {signed(scale)} × {inParens(checkDistance)}² + {inParens(vertex.y)} = {signed(check.y)}.
                This matches the other observation.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(QuadraticRuleRecoveryViewSchema, QuadraticRuleRecoveryCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
