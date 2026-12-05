import {isJoinedPrismMeasuresProblem} from '../../../types/problem-guards/joined-prism-measures.ts';
import {isRightPrismMeasuresProblem} from '../../../types/problem-guards/right-prism-measures.ts';
import {triangularPrismSurfaceEvidence} from '../../../types/problem-guards/triangular-prism-surface.ts';
import type {CompositePrismSurfaceProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {JoinedPrismSurfaceArea} from './joined-prism-measures-view.tsx';
import {NonrectangularRightPrismBody} from './nonrectangular-right-prism-view.tsx';
import {TriangularPrismSurfaceArea} from './triangular-prism-surface-view.tsx';

export function CompositePrismSurfaceBody({viewId, data, story, isSolutionView}: {
    viewId: string; data: CompositePrismSurfaceProblem; story: boolean; isSolutionView: boolean;
}) {
    if (data?.kind === 'joined-prism-measures' && isJoinedPrismMeasuresProblem(data) && data.task === 'surface') {
        return <JoinedPrismSurfaceArea data={data} story={story} isSolutionView={isSolutionView} />;
    }
    if (data?.kind === 'right-prism-measures' && isRightPrismMeasuresProblem(data) && data.task === 'surface') {
        return <NonrectangularRightPrismBody data={data} story={story} isSolutionView={isSolutionView} />;
    }
    if (data?.kind === 'polyhedral-net-relations') {
        const evidence = triangularPrismSurfaceEvidence(data);
        if (evidence) return <TriangularPrismSurfaceArea evidence={evidence} story={story} isSolutionView={isSolutionView} />;
    }
    throw new ViewValidationError(viewId, 'Expected verified measurements for the exterior of a right prism or joined solids.');
}
