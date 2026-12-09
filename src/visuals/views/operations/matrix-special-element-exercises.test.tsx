import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {MatrixSpecialElementsProblem} from '../../../types/problems.ts';
import {isMatrixSpecialElements, specialMatrixEvidence} from '../../../types/problem-guards/matrix-special-elements.ts';
import {MatrixSpecialElementExplainCore} from './matrix-special-element-explain/view.tsx';

const a = [[3,-1,2],[5,4,0]];
const props = (data: MatrixSpecialElementsProblem, isSolutionView: boolean) => ({
    viewId: 'matrix-special-element-explain' as const, seed: 1, targetLabels: [], isSolutionView, problem: {type: 'arithmetic' as const,data,labels: []}
});
it.each([
    {role:'zero-addition', left:'O + A', right:'A + O', evidence:'0 + 3 = 3 + 0 = 3'},
    {role:'zero-product', left:'LA', right:'AR', evidence:'0 · 3 = 3 · 0 = 0'},
    {role:'multiplicative-identity', left:'I₂A', right:'AI₃', evidence:'1 · 3 = 3 · 1 = 3'}
] as const)('shows both sides of $role and relates matrix entries to the scalar operation', ({role,left,right,evidence}) => {
    const data = specialMatrixEvidence(a,role,4,2);
    const question = renderToStaticMarkup(<MatrixSpecialElementExplainCore payload={props(data,false)}/>);
    const answer = renderToStaticMarkup(<MatrixSpecialElementExplainCore payload={props(data,true)}/>);
    for (const expected of [left,right,'a number']) expect(question).toContain(expected);
    expect(question).not.toContain('Left action result');
    for (const expected of [evidence,'Left action result','Right action result']) expect(answer).toContain(expected);
    if (role === 'zero-product') {
        expect(answer).toContain('(4 × 3)');
        expect(answer).toContain('(2 × 2)');
    }
});
it('rejects malformed or misordered special matrices and false results', () => {
    const valid = specialMatrixEvidence(a,'multiplicative-identity',2,3);
    const invalid = [{}, {...valid,role:'other'}, {...valid,leftAction:{...valid.leftAction,left:[[1,0],[1,1]]}},
        {...valid,rightAction:{...valid.rightAction,result:[[0,0,0],[0,0,0]]}}, {...valid,rightAction:valid.leftAction},
        {...valid,leftAction:{...valid.leftAction,left:[]}}];
    for (const value of invalid) {
        expect(isMatrixSpecialElements(value)).toBe(false);
        expect(() => renderToStaticMarkup(<MatrixSpecialElementExplainCore payload={props(value as MatrixSpecialElementsProblem,true)}/>)).toThrow();
    }
});
