import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {AffineRewriteStep, AlgebraExpressionEquivalenceProblem, PolynomialFormsProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AlgebraExpression} from '../algebra-expression-format.tsx';
import {Polynomial, PolynomialCard} from '../polynomial-operation-display.tsx';
import {AlgebraIdentifyStructuralRewriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-identify-structural-rewrite';
const affineEvidence: Record<AffineRewriteStep['kind'], string> = {
    distribution: 'The same scalar multiplies every term in the group. Distribute it across the group or factor it out of each term.',
    collection: 'The like terms contain the same variable to the same power. Their signed coefficients can be added.',
    association: 'The nested operations are the same. Regroup the operands without changing their order.',
    commutation: 'The terms of a sum or the factors of a product can be exchanged.',
    'constant-arithmetic': 'The numerical subexpression contains only constants. Replace it with its exact value.',
    'coefficient-normalization': 'Group the terms with the same variable and collect their signed coefficients.'
};

function AffineRewrite({data, solution}: {data: AlgebraExpressionEquivalenceProblem; solution: boolean}) {
    const {sourceExpressionId, equivalentExpressionId, steps} = data.validIdentity;
    const source = data.expressions.find(expr => expr.expressionId === sourceExpressionId);
    const equivalent = data.expressions.find(expr => expr.expressionId === equivalentExpressionId);
    if (!source || !equivalent) throw new ViewValidationError(VIEW_ID, 'Both forms of the identity must be supplied.');
    return <>
        <p>Use rational values for {data.domain.symbols.map(symbol => symbol.symbol).join(' and ')}.</p>
        <p className="text-center text-3xl"><AlgebraExpression node={source.root} symbols={data.domain.symbols} /></p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 p-3">
            <p className="text-center text-2xl"><AlgebraExpression node={source.root} symbols={data.domain.symbols} />
                {' = '}<AlgebraExpression node={equivalent.root} symbols={data.domain.symbols} /></p>
            <p>{affineEvidence[steps[0].kind]}</p>
        </div>}
    </>;
}

function PolynomialRewrite({data, solution}: {data: PolynomialFormsProblem; solution: boolean}) {
    const {symbol, identity: {left, right}, coefficients, structuralRewrite} = data;
    const lhs = <Polynomial values={coefficients} symbol={symbol} />;
    const product = <>(<Polynomial values={left} symbol={symbol} />)(<Polynomial values={right} symbol={symbol} />)</>;
    const rewrite = structuralRewrite.kind === 'product-expansion'
        ? {original: product, result: lhs, evidence: 'Multiply each term of the first factor by each term of the second, then collect products with the same power.'}
        : structuralRewrite.kind === 'difference-of-squares'
            ? {original: lhs, result: product, evidence: 'The two terms are squares separated by subtraction. Factor their difference into a sum and a difference.'}
            : {original: lhs, result: <>(<Polynomial values={left} symbol={symbol} />)<sup>2</sup></>,
                evidence: 'The outer terms are squares. The middle term is twice the product of their square-root terms with its sign, giving the square of a binomial.'};
    return <>
        <p>Use real values of <i>{symbol}</i>.</p>
        <p className="text-center text-3xl">{rewrite.original}</p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 p-3">
            <p className="text-center text-2xl">{rewrite.original} = {rewrite.result}</p>
            <p>{rewrite.evidence}</p>
        </div>}
    </>;
}

export function AlgebraIdentifyStructuralRewrite({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    return <PolynomialCard title="Identify a way to rewrite the expression">
        <p>Use its structure to find an equivalent expression. State what feature suggests your rewrite.</p>
        {'validIdentity' in data
            ? <AffineRewrite data={data} solution={payload.isSolutionView} />
            : <PolynomialRewrite data={data} solution={payload.isSolutionView} />}
    </PolynomialCard>;
}

const ConfiguredView = withConfig(AlgebraIdentifyStructuralRewriteViewSchema, AlgebraIdentifyStructuralRewrite);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredView payload={payload} />);
        }
    };
}
