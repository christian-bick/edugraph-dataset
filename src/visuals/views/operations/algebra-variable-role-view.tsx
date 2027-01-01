import type {
    AlgebraVariableMeaningProblem, AlgebraVariableUseProblem, AlgebraVariableVariationProblem, ExactSymbolicExpressionNode
} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {CovariationEquation, CovariationSituation, covariationQuantityName} from './algebra-covariation-format.tsx';
import {AlgebraExpression} from './algebra-expression-format.tsx';
import {domainNames} from './algebra-variable-meaning-view.tsx';
import {exactNumericNotation, exactNumericValue} from './numerical-power-expression-format.tsx';

const quantityNames = {
    number: 'the starting number',
    count: 'the number of tokens in a bag',
    length: 'the length of a line segment in metres'
} as const;

const operationNames = {addition: 'sum', subtraction: 'difference', multiplication: 'product', division: 'quotient'} as const;

/** Describe the supplied syntax in the learner's input language without printing the requested algebra. */
function expressionInWords(node: ExactSymbolicExpressionNode, quantity: string): string {
    switch (node.kind) {
        case 'number': return exactNumericNotation(node.notation).replace(/^-/, '−');
        case 'variable': return quantity;
        case 'group': return expressionInWords(node.expression, quantity);
        case 'negation': return `the opposite of ${expressionInWords(node.operand, quantity)}`;
        case 'power': return `${expressionInWords(node.base, quantity)} raised to the power ${node.exponent}`;
        case 'binary': return `the ${operationNames[node.operation]} of ${expressionInWords(node.left, quantity)} and ${expressionInWords(node.right, quantity)}`;
    }
}

function NamedValueSituation({data}: {data: AlgebraVariableMeaningProblem}) {
    const quantity = quantityNames[data.quantity.kind];
    const fixed = data.role.kind === 'particular-unknown';
    return (
        <div className="space-y-2" data-role="named-variable-situation">
            <p>{data.quantity.kind === 'number' ? (fixed ? 'A starting number is unknown.' : 'Choose any starting number.')
                : `Use ${quantity} as the starting value.`}
                {' '}The allowed values are {domainNames[data.domain.name]}.</p>
            <p>{fixed
                ? 'In one fixed situation, the following two calculations give the same result.'
                : 'The following two calculations give the same result for every allowed starting value.'}</p>
            <ul className="list-disc space-y-1 pl-6">
                {data.expressions.map(expression =>
                    <li key={expression.expressionId} className="first-letter:uppercase">{expressionInWords(expression.root, quantity)}.</li>)}
            </ul>
        </div>
    );
}

function VaryingInputDomain({data, revealSymbol = false}: {data: AlgebraVariableVariationProblem; revealSymbol?: boolean}) {
    const {input} = data.model;
    return <p data-role="varying-input-domain">
        {revealSymbol ? <><i>{input.symbol}</i> can take</> : <>The {covariationQuantityName(input)} can take</>}
        {' '}{input.domain.kind === 'integer' ? 'whole-number values' : 'any real value'} from
        {' '}{exactNumericValue(input.domain.minimum)} to {exactNumericValue(input.domain.maximum)} {input.unit.name}, inclusive.
    </p>;
}

export function VariableRoleSituation({data}: {data: AlgebraVariableUseProblem}) {
    if (data.kind !== 'algebra-variable-variation') return <NamedValueSituation data={data} />;
    return <div className="space-y-2">
        <CovariationSituation data={data.model} />
        <VaryingInputDomain data={data} />
    </div>;
}

function VaryingQuantityAnswer({data}: {data: AlgebraVariableVariationProblem}) {
    const {input, output, domainImage} = data.model;
    const examples = [domainImage.atMinimumInput, domainImage.atMaximumInput];
    return (
        <div className="space-y-2">
            <p><i>{input.symbol}</i> represents {covariationQuantityName(input)}.
                As it changes, <i>{output.symbol}</i>, the {covariationQuantityName(output)}, changes with it.</p>
            <VaryingInputDomain data={data} revealSymbol />
            <div className="text-xl" data-role="variable-role-relation"><CovariationEquation data={data.model} /></div>
            <table className="w-full border-collapse text-center" data-role="varying-value-examples">
                <thead><tr>
                    <th scope="col" className="border border-emerald-300 px-2 py-1"><i>{input.symbol}</i> ({input.unit.name})</th>
                    <th scope="col" className="border border-emerald-300 px-2 py-1"><i>{output.symbol}</i> ({output.unit.name})</th>
                </tr></thead>
                <tbody>{examples.map(({input, inputNotation, outputNotation}) => (
                    <tr key={exactNumericValue(input)}>
                        <td className="border border-emerald-300 px-2 py-1">{exactNumericNotation(inputNotation)}</td>
                        <td className="border border-emerald-300 px-2 py-1">{exactNumericNotation(outputNotation)}</td>
                    </tr>
                ))}</tbody>
            </table>
        </div>
    );
}

export function VariableRoleAnswer({data}: {data: AlgebraVariableUseProblem}) {
    if (data.kind === 'algebra-variable-variation') return <VaryingQuantityAnswer data={data} />;
    const [left, right] = data.expressions;
    const symbols = [{...data.symbol, domain: data.domain.set}];
    const letter = <i>{data.symbol.symbol}</i>;
    return (
        <div className="space-y-2">
            <p>{letter} represents {quantityNames[data.quantity.kind]}. The allowed values are {domainNames[data.domain.name]}.</p>
            <div className="text-xl" data-role="variable-role-relation">
                <AlgebraExpression node={left.root} symbols={symbols} /> = <AlgebraExpression node={right.root} symbols={symbols} />
            </div>
            {data.role.kind === 'particular-unknown'
                ? <p>The condition fixes one value, {letter} = {exactNumericValue(data.role.uniqueValueWitness.uniqueValue)}.</p>
                : <p>The relation is an identity. Both sides give the same result for every allowed value of {letter}.</p>}
        </div>
    );
}

/** The established interpretation view can still project every member of its producer's payload. */
export function VariableVariationInterpretation({data, isSolutionView}: {data: AlgebraVariableVariationProblem; isSolutionView: boolean}) {
    return (
        <ExerciseCard title="Interpret the letters">
            <VariableRoleSituation data={data} />
            {isSolutionView ? <WorkedAnswer><VariableRoleAnswer data={data} /></WorkedAnswer> : <>
                <div className="text-xl"><CovariationEquation data={data.model} /></div>
                <p className="font-semibold">Explain what each letter represents and why its value can change.</p>
            </>}
        </ExerciseCard>
    );
}
