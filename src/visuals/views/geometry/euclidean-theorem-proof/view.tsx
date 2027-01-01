import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTriangleMotionProof} from '../../../../types/problem-guards/triangle-motion-proof.ts';
import {angleAngleProof, isTriangleSimilarityProof} from '../../../../types/triangle-similarity-proofs.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {EuclideanTheoremProofViewSchema, type EuclideanTheoremProofViewConfig} from './spec.ts';
import {TriangleMotionExercise} from './triangle-motion.tsx';
import {SimilarityExercise} from '../triangle-similarity-proof.tsx';
import {PlaneAngleArgument} from '../plane-angle-argument.tsx';
import {PythagoreanProof} from '../pythagorean-proof.tsx';
import {TrigonometricLawProof} from './trigonometric-laws.tsx';
import {CircleSimilarityProof, CyclicQuadrilateralProof} from '../circle-theorem-tasks.tsx';
import {ParallelAngleProof} from './parallel-angle-proofs.tsx';
import {SlopeCriterionProof} from './slope-criteria.tsx';
import {EuclideanIncidenceProof} from './euclidean-incidence.tsx';
import {DiameterTangentProof} from './diameter-tangent.tsx';
import {RightTriangleRatioIdentityProof} from './ratio-identity.tsx';
import '../../../../tailwind.css';

const id = 'euclidean-theorem-proof';
export function EuclideanTheoremProofCore({payload, config}: {payload: ViewRenderPayload<typeof id>; config?: EuclideanTheoremProofViewConfig}) {
    const {data} = payload.problem;
    if (data && 'ratio' in data) {
        validateProblemData(id, data, ['ratio', 'adjacent', 'opposite', 'hypotenuse']);
        return <RightTriangleRatioIdentityProof data={data} answer={payload.isSolutionView} />;
    }
    validateProblemData(id, data, ['kind']);
    if (data.kind === 'euclidean-theorem-relations') return <EuclideanIncidenceProof data={data} answer={payload.isSolutionView}/>;
    if (data.kind === 'circle-similarity-relations') return <CircleSimilarityProof data={data} answer={payload.isSolutionView}/>;
    if (data.kind === 'circle-theorem-relations') return data.tangentStudy
        ? <DiameterTangentProof data={data} answer={payload.isSolutionView} digital={config?.digitalGeometry === true} />
        : <CyclicQuadrilateralProof data={data} answer={payload.isSolutionView}/>;
    if(data.kind==='coordinate-line-relations') return <SlopeCriterionProof data={data} answer={payload.isSolutionView}/>;
    if (data.kind === 'triangle-trigonometric-relations') return <TrigonometricLawProof data={data} answer={payload.isSolutionView}/>;
    if (data.kind === 'plane-angle-theorem-relations' || data.kind === 'pythagorean-proof-relations') {
        const solution = payload.isSolutionView;
        if (data.similarityProof) {
            const profile = data.kind === 'pythagorean-proof-relations' ? (data.direction === 'forward' ? 'hypotenuse-altitude' : undefined)
                : data.theorem === 'aa' ? 'aa-transformation' : data.theorem;
            if (data.similarityProof.profile !== profile || !isTriangleSimilarityProof(data.similarityProof)) {
                throw new ViewValidationError(id, 'Expected valid triangle similarity proof evidence for the stated theorem.');
            }
            return <SimilarityExercise proof={data.similarityProof} solution={solution}/>;
        }
        if (data.kind === 'plane-angle-theorem-relations' && data.theorem === 'aa') {
            const proof = angleAngleProof(data.triangle, data.dilation, 1);
            if (!isTriangleSimilarityProof(proof)) throw new ViewValidationError(id, 'Expected a positive similarity and nondegenerate triangles.');
            return <SimilarityExercise proof={proof} solution={solution}/>;
        }
        if (data.kind === 'plane-angle-theorem-relations' && (data.theorem === 'parallel-transversal' || data.theorem === 'angle-sum')) {
            return <ParallelAngleProof data={data} answer={solution}/>;
        }
        return <main className="w-[760px] max-w-[96vw] rounded-xl bg-white p-3 text-lg">
            <p className="px-6 pt-3 font-semibold">Write a direct proof valid for every figure satisfying the stated hypotheses. Justify each inference.</p>
            {data.kind === 'plane-angle-theorem-relations' ? <PlaneAngleArgument data={data} answer={solution}/> : <PythagoreanProof data={data} answer={solution}/>}
        </main>;
    }
    if (!isTriangleMotionProof(data)) throw new ViewValidationError(id, 'Expected valid Euclidean proof evidence.');
    return <TriangleMotionExercise data={data} solution={payload.isSolutionView}/>;
}
export const EuclideanTheoremProof = withConfig(EuclideanTheoremProofViewSchema, EuclideanTheoremProofCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EuclideanTheoremProof payload={payload}/>);
};
