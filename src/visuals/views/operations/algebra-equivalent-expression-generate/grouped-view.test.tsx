import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildAlgebraExpressionEquivalenceProblem} from '../../../../generators/algebra/algebra-equivalence-helpers.ts';
import {isAlgebraExpressionEquivalenceProblem} from '../../../../types/problem-guards/algebra-equivalence.ts';
import type {AffineExpression, CommonAffineDomain, ExactSymbolicExpressionNode} from '../../../../types/problems.ts';
import {equivalenceBinary as binary, equivalenceGroup as group, equivalenceNumber as number, equivalenceVariable as variable} from '../algebra-equivalence-fixtures.ts';
import {AlgebraEquivalenceGenerateBody} from '../algebra-equivalence-view.tsx';

const domain: CommonAffineDomain = {domainId: 'all-rationals', kind: 'independent-rational-variables', symbols: [{
    symbolId: 'x', symbol: 'x', domain: {kind: 'rational', lower: null, upper: null, excludedValues: []}
}]};
const expression = (expressionId: string, root: ExactSymbolicExpressionNode): AffineExpression => ({expressionId, domainId: domain.domainId, root});

function fixture(operation: 'addition' | 'subtraction') {
    const addition = operation === 'addition';
    const leftVariable = binary('left-variable-term', 'multiplication', number('left-coefficient', 3, 2), variable('left-variable'));
    const rightVariable = binary('right-variable-term', 'multiplication', number('right-coefficient', 1, 3), variable('right-variable'));
    const leftConstant = number('left-constant', 7, 4), rightConstant = number('right-constant', -2, 3);
    const source = binary('source-root', operation,
        group('left-group', binary('left-affine', 'addition', leftVariable, leftConstant)),
        group('right-group', binary('right-affine', 'addition', rightVariable, rightConstant)));
    const constants = group('constants-group', binary('constant-operation', operation, leftConstant, rightConstant));
    const open = binary('open-root', 'addition', binary('variable-operation', operation, leftVariable, rightVariable), constants);
    const collectedVariable = binary('collected-variable-term', 'multiplication',
        number('collected-coefficient', addition ? 11 : 7, 6), variable('left-variable'));
    const collected = binary('collected-root', 'addition', collectedVariable, constants);
    const result = binary('collected-root', 'addition', collectedVariable, number('evaluated-constant', addition ? 13 : 29, 12));
    return buildAlgebraExpressionEquivalenceProblem({domain, sourceExpressionId: 'source', equivalentExpressionId: 'result', candidateExpressionId: 'result',
        expressions: [expression('source', source), expression('open', open), expression('collected', collected), expression('result', result)],
        rewriteSteps: [
            {kind: 'coefficient-normalization', beforeExpressionId: 'source', afterExpressionId: 'open', beforeSubtreeId: 'source-root', afterSubtreeId: 'open-root'},
            {kind: 'collection', beforeExpressionId: 'open', afterExpressionId: 'collected', beforeSubtreeId: 'open-root', afterSubtreeId: 'collected-root'},
            {kind: 'constant-arithmetic', beforeExpressionId: 'collected', afterExpressionId: 'result', beforeSubtreeId: 'constants-group', afterSubtreeId: 'evaluated-constant'}
        ]});
}

const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

it.each([
    ['addition', 'Add the two expressions, then combine like terms and constants.', '(3/2) + (1/3) = 11/6', '(7/4) + (-2/3) = 13/12'],
    ['subtraction', 'Subtract the entire second expression, then combine like terms and constants.', '(3/2) - (1/3) = 7/6', '(7/4) - (-2/3) = 29/12']
] as const)('projects the grouped %s without revealing any work in question mode', (operation, prompt, coefficients, constants) => {
    const data = fixture(operation);
    expect(isAlgebraExpressionEquivalenceProblem(data)).toBe(true);
    const question = renderToStaticMarkup(<AlgebraEquivalenceGenerateBody data={data} isSolutionView={false} />);
    const solution = renderToStaticMarkup(<AlgebraEquivalenceGenerateBody data={data} isSolutionView={true} />);
    expect(question).toContain(prompt);
    expect(question).not.toMatch(/affine-normal-form|affine-rewrite-step|equivalence-generated-answer|grouped-affine-work/);
    expect(solution.match(/data-role="affine-rewrite-step"/g)).toHaveLength(3);
    expect(solution).toContain('data-role="grouped-affine-work"');
    expect(text(solution)).toContain(`Coefficient of x : ${coefficients}`);
    expect(text(solution)).toContain(`Constant: ${constants}`);
    expect(solution).toContain('data-role="equivalence-generated-answer"');
    if (operation === 'subtraction') {
        expect(solution).toContain('The minus sign applies to every term in the second group, including the constant.');
    }
});
