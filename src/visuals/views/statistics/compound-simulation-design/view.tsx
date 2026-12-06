import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isCompoundChanceProblem} from '../../../../types/problem-guards/compound-chance.ts';
import type {CompoundSimulationProcedure} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SimulationCard, SimulationEvent, SimulationProtocol} from '../compound-simulation-view.tsx';
import {CompoundSimulationDesignViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compound-simulation-design';
const procedureName = (procedure: CompoundSimulationProcedure): string => procedure.kind === 'fixed-donors'
    ? `Fixed trial of ${procedure.trialLength} donors` : procedure.kind === 'stopped-donors'
        ? 'Stop at the first type A' : 'One accepted card per trial';

export function CompoundSimulationDesignCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'procedures']);
    if (!isCompoundChanceProblem(data, 'design')) {
        throw new ViewValidationError(VIEW_ID, 'Expected one or more valid simulation designs for the same event.');
    }
    const {procedures} = data;
    const [sample] = procedures;
    const open = procedures.length > 1;
    const trialRequirement = open ? 'Choose a trial rule that can use observations from several donors.'
        : sample.kind === 'fixed-donors' ? `Use exactly ${sample.trialLength} donor observations in every trial. Check the classification at every position.`
            : sample.kind === 'stopped-donors' ? 'Each trial must stop at the first type-A donor. Use that donor’s position to score the trial.'
                : 'Use pairs of digits to represent a card. Every completed trial must produce one card, and all cards must be equally likely.';

    return <SimulationCard title="Design a random-digit simulation">
        <SimulationEvent procedure={sample} />
        {(!payload.isSolutionView || (!open && sample.kind !== 'card')) && <p data-role="required-trial-structure">
            {payload.isSolutionView && <><strong>Required trial structure</strong><br /></>}
            {trialRequirement}
        </p>}
        {!payload.isSolutionView ? <>
            <p>Explain how to map the digits, when a trial ends and what earns one hit.</p>
        </> : <div className="space-y-3" data-role="completed-simulation-design">
            {procedures.map(procedure => <section key={procedure.kind} className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                <h2 className="text-lg font-semibold">{procedureName(procedure)}</h2>
                <SimulationProtocol procedure={procedure} />
            </section>)}
        </div>}
    </SimulationCard>;
}

export const CompoundSimulationDesign = withConfig(CompoundSimulationDesignViewSchema, CompoundSimulationDesignCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<CompoundSimulationDesign payload={payload} />);
    };
}
