import {createRoot} from 'react-dom/client';
import {isRationalPropertyRelationProblem} from '../../../../types/problem-guards/rational-property-relation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExactNumericExpression} from '../numerical-power-expression-format.tsx';
import {propertyResultText, RationalPropertyWork} from '../rational-property-work.tsx';
import {RationalPropertyStrategyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-property-strategy';

export function RationalPropertyStrategyCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'original', 'rewrites']);
    if (!isRationalPropertyRelationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected valid equivalent rational expressions and exact results.');
    }

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Use a property to calculate</h1>
        <p className="mt-4 rounded-lg border border-slate-300 bg-white p-3 text-center text-2xl font-semibold tabular-nums"
            data-role="rational-property-expression"><ExactNumericExpression node={data.original.expression} /></p>
        <p className="mt-4">Choose a property that helps you evaluate the expression. Name it, show an equivalent rewrite, and find the value.
            {data.inverse?.operation === 'addition' ? ' Use 0 to explain why any replacement for subtraction works.'
                : ' If you replace an operation, explain why the replacement preserves the value.'}</p>
        {data.continuation && <p className="mt-3" data-role="rational-property-adjustment">
            Then add <ExactNumericExpression node={data.continuation.adjustment} atomic /> to that value.
        </p>}
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="rational-property-solution">
            <RationalPropertyWork data={data} />
            {data.continuation && <p className="font-semibold" data-role="rational-property-final-value">
                {propertyResultText(data.original.finalValue, data)} + <ExactNumericExpression node={data.continuation.adjustment} atomic />
                {' = '}{propertyResultText(data.continuation.result, data)}.
            </p>}
        </section>}
    </main>;
}

export const RationalPropertyStrategy = withConfig(RationalPropertyStrategyViewSchema, RationalPropertyStrategyCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalPropertyStrategy payload={payload} />);
        }
    };
}
