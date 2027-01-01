import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray} from '../../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {IntegralRegionPlot} from '../integral-region-plot.tsx';
import {AreaBetweenCurvesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'area-between-curves';
type Payload = ViewRenderPayload<typeof id>;
const shifted = (constant: number) => constant ? `(x ${constant < 0 ? '+' : '−'} ${Math.abs(constant)})` : 'x';

export function AreaBetweenCurvesCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['profile', 'factor', 'level', 'center', 'halfWidth', 'lobeArea', 'intersections']);
    if (data.profile !== 'area' || !isDenseArray(data.intersections) || data.intersections.length !== 3
        || ![data.factor, data.level, data.center, data.halfWidth, data.lobeArea].every(Number.isFinite)
        || data.factor <= 0 || data.halfWidth <= 0 || data.lobeArea <= 0
        || data.lobeArea !== data.factor * data.halfWidth ** 4 / 4
        || ![-1, 0, 1].every((offset, index) => data.intersections[index] === data.center + offset * data.halfWidth)) {
        throw new ViewValidationError(id, 'Expected two curves bounding two lobes.');
    }
    const {factor, level, halfWidth, lobeArea, intersections: [a, b, c]} = data;
    const term = `${factor === 1 ? '' : factor}${[a, b, c].map(shifted).join('')}`;
    const offset = level === 0 ? '' : level > 0 ? ` + ${level}` : ` − ${Math.abs(level)}`;
    return <ExerciseCard title="Find the area between two curves">
        <p><span className="font-mono text-blue-800">f(x) = {term}{offset}</span> <span className="font-mono text-fuchsia-800">g(x) = {level}</span></p>
        <IntegralRegionPlot left={a} right={c} f={x => factor * (x - a) * (x - b) * (x - c) + level} g={() => level}
            cuts={data.intersections} minY={Math.min(0, level) - factor * halfWidth ** 3 / 2 - 0.5}
            maxY={Math.max(0, level) + factor * halfWidth ** 3 / 2 + 0.5} showCuts={payload.isSolutionView} />
        <p>Find where the two curves intersect and calculate the total shaded area. Split your integral where the upper curve changes.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Setting f(x) − g(x) = {term} = 0 gives the three boundaries <strong>x = {a}, {b}, {c}</strong>.</p>
            <p>On ({a}, {b}), f is above g. On ({b}, {c}), g is above f.</p>
            <p className="font-mono">A = ∫[{a}, {b}] (f − g) dx + ∫[{b}, {c}] (g − f) dx</p>
            <p>Set t = {shifted(b)}. Then f − g = {factor}(t³ − {halfWidth ** 2}t), with primitive {factor}(t⁴/4 − {halfWidth ** 2}t²/2). Evaluate on [−{halfWidth}, 0] and use its negative on [0, {halfWidth}].</p>
            <p className="font-mono">A = {lobeArea} + {lobeArea} = <strong>{2 * lobeArea} square units</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(AreaBetweenCurvesViewSchema, AreaBetweenCurvesCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
