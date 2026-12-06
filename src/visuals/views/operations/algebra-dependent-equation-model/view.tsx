import {createRoot} from 'react-dom/client';
import {isAlgebraCovariationProblem} from '../../../../types/problem-guards/algebra-covariation.ts';
import {hasDirectProportion} from '../../../../types/problem-guards/direct-proportion.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {LegacyDirectProportionCovariationProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CovariationDomains, CovariationEquation, covariationQuantityName, CovariationRoles, CovariationSituation} from '../algebra-covariation-format.tsx';
import {AlgebraCovariationBody} from '../algebra-covariation-view.tsx';
import {exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {SignedAffineModel} from '../signed-affine-quantity-display.tsx';
import {AlgebraDependentEquationModelViewSchema, type AlgebraDependentEquationModelViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-dependent-equation-model';

function ProportionalEquationModel({data, solved}: {data: LegacyDirectProportionCovariationProblem; solved: boolean}) {
    const {input, output} = data;
    return <main className="w-[800px] max-w-[96vw] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
        <h1 className="text-xl font-semibold">Write a proportional equation</h1>
        <p className="mt-3">Write an equation for {covariationQuantityName(output)} in terms of {covariationQuantityName(input)}.
            Use <i>{input.symbol}</i> and <i>{output.symbol}</i> and explain what each letter represents.</p>
        <section className="mt-4 rounded-xl bg-slate-100 p-5">
            <CovariationSituation data={data} />
            <CovariationDomains data={data} revealSymbols={false} />
        </section>
        {solved ? <section className="mt-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900" data-role="proportional-equation-model">
            <CovariationRoles data={data} />
            <p className="text-2xl" data-role="covariation-model-equation"><CovariationEquation data={data} /></p>
            <p>Each unit of {covariationQuantityName(input)} contributes {exactNumericNotation(data.equation.slopeNotation)} {output.unit.name}.
                The output starts at zero, so multiplying by this rate gives the total.</p>
        </section> : <div className="mt-5 space-y-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-slate-600" data-role="covariation-response">
            <p>Equation ____</p>
            <p>Meaning of <i>{input.symbol}</i> ____</p>
            <p>Meaning of <i>{output.symbol}</i> ____</p>
        </div>}
    </main>;
}

export const AlgebraDependentEquationModelCore = ({config, payload}: {config: AlgebraDependentEquationModelViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) => {
    const data = payload.problem.data;
    if (data?.kind === 'signed-affine-quantity') {
        if (config.presentation !== 'quantitative-model' || data.source !== 'signed-model' || !isSignedAffineQuantityProblem(data)) {
            throw new ViewValidationError(VIEW_ID, 'Expected a checked signed affine law for the quantitative model.');
        }
        return <SignedAffineModel data={data} solved={payload.isSolutionView} />;
    }
    // selectedRelations and calculation work can validly be empty; the total guard checks them.
    validateProblemData(VIEW_ID, data, ['kind', 'input', 'output', 'context', 'equation', 'lawProof', 'domainImage', 'table', 'graph']);
    if (!isAlgebraCovariationProblem(data)) throw new ViewValidationError(VIEW_ID, 'The quantity law, full-domain witnesses or table/graph correspondences are inconsistent.');
    if (config.presentation === 'proportional-model') {
        if (!hasDirectProportion(data)) throw new ViewValidationError(VIEW_ID, 'Expected a direct proportion with zero initial output and checked rate evidence.');
        return <ProportionalEquationModel data={data} solved={payload.isSolutionView} />;
    }
    return <AlgebraCovariationBody data={data} task="model" isSolutionView={payload.isSolutionView} seed={payload.seed} />;
};
export const AlgebraDependentEquationModel = withConfig(AlgebraDependentEquationModelViewSchema, AlgebraDependentEquationModelCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraDependentEquationModel payload={payload} />);
    };
}
