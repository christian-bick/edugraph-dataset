import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {IntegralRegionPlot} from '../integral-region-plot.tsx';
import {XAxisRevolutionVolumeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'x-axis-revolution-volume';
type Payload = ViewRenderPayload<typeof id>;

export function XAxisRevolutionVolumeCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['profile', 'end', 'outerStart', 'inner', 'piCoefficientNumerator']);
    if (data.profile !== 'volume') throw new ViewValidationError(id, 'Expected a region above the axis of revolution.');
    const {end, outerStart, inner, piCoefficientNumerator} = data;
    if (![end, outerStart, inner, piCoefficientNumerator].every(Number.isFinite) || end <= 0
        || inner < 0 || outerStart <= inner || piCoefficientNumerator <= 0
        || piCoefficientNumerator !== (end + outerStart) ** 3 - outerStart ** 3 - 3 * inner ** 2 * end) {
        throw new ViewValidationError(id, 'Expected consistent dimensions and an exact volume of revolution.');
    }
    const volume = piCoefficientNumerator % 3 ? `(${piCoefficientNumerator}/3)π` : `${piCoefficientNumerator / 3}π`;
    return <ExerciseCard title="Find a volume of revolution">
        <p>Rotate the shaded region for 0 ≤ x ≤ {end} around the x-axis.</p>
        <p><span className="font-mono text-blue-800">f(x) = x + {outerStart}</span> <span className="font-mono text-fuchsia-800">g(x) = {inner}</span></p>
        <IntegralRegionPlot left={0} right={end} f={x => x + outerStart} g={() => inner} cuts={[0, end]}
            minY={-1} maxY={end + outerStart + 0.6} showCuts={payload.isSolutionView} />
        <p>Write the outer and inner radii as distances from the axis. Use the resulting cross-sectional area to calculate the volume.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The upper boundary is {`x + ${outerStart}`} units above the axis, so <strong>R(x) = x + {outerStart}</strong>. The lower boundary is {inner} units above it, so <strong>r(x) = {inner}</strong>.</p>
            <p>{inner ? 'Each cross-section is a washer with the inner disk removed.' : 'The inner radius is zero, so each cross-section is a disk.'} Its area is π(R² − r²).</p>
            <p className="font-mono">V = π ∫[0, {end}] ((x + {outerStart})² − {inner ** 2}) dx</p>
            <p className="font-mono">V = π[(x + {outerStart})³/3 − {inner ** 2}x] evaluated from 0 to {end} = <strong>{volume} cubic units</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(XAxisRevolutionVolumeViewSchema, XAxisRevolutionVolumeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
