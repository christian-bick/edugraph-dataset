import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRightPrismMeasuresProblem} from '../../../../types/problem-guards/right-prism-measures.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isValidRectangularPrismVolume} from '../volume-rectangular-prism-helpers.ts';
import {RectangularPrismBody} from '../volume-rectangular-prism-view.tsx';
import {FractionalRectangularPrismBody} from '../fractional-prism-view.tsx';
import {validateFractionalPrismPresence} from '../fractional-prism-validation.ts';
import {NonrectangularRightPrismBody} from '../nonrectangular-right-prism-view.tsx';
import {CurvedSolidVolumeView} from '../curved-solid-volume-view.tsx';
import {PyramidVolumeTask} from '../pyramid-volume-view.tsx';
import {VolumeFormulaExecutionViewConfig, VolumeFormulaExecutionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'volume-formula-execution';
interface CoreProps {
    config: VolumeFormulaExecutionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export const VolumeFormulaExecutionCore = ({payload}: CoreProps) => {
    const data = payload.problem.data;
    if (data?.kind === 'pyramid-volume-relations') {
        return <PyramidVolumeTask data={data} answer={payload.isSolutionView} />;
    }
    if (data?.kind === 'curved-solid-volume-relations') {
        return <CurvedSolidVolumeView data={data} answer={payload.isSolutionView} mode="execution" />;
    }
    if (data?.kind === 'right-prism-measures') {
        if (!isRightPrismMeasuresProblem(data) || data.task !== 'volume') {
            throw new ViewValidationError(VIEW_ID, 'Expected a measured right prism and its exact volume.');
        }
        return <NonrectangularRightPrismBody data={data} story={false} isSolutionView={payload.isSolutionView} />;
    }
    validateProblemData(VIEW_ID, data, [
        'kind', 'unitId', 'unitCubeEdgeLength', 'dimensions', 'occupiedCells',
        'heightLayers', 'baseAreaSquareUnits', 'cubeCount', 'volumeCubicUnits', 'measuredInput'
    ]);
    validateFractionalPrismPresence(VIEW_ID, data);
    if (!isValidRectangularPrismVolume(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected exact prism dimensions, packing partitions, and products.');
    }
    return data.kind === 'fractional-rectangular-prism-volume'
        ? <FractionalRectangularPrismBody data={data} isSolutionView={payload.isSolutionView} task="formula-execution" />
        : <RectangularPrismBody data={data} isSolutionView={payload.isSolutionView} task="formula-execution" />;
};

export const VolumeFormulaExecutionView = withConfig(
    VolumeFormulaExecutionViewSchema, VolumeFormulaExecutionCore
);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<VolumeFormulaExecutionView payload={payload} />);
};
