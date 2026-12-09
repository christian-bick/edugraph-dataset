import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {EuclideanTheoremRelationsGenerator} from '../../../../generators/geometry/euclidean-theorem-relations/generator.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {EuclideanTheoremProofCore} from './view.tsx';

const generator = new EuclideanTheoremRelationsGenerator();
it.each([
    {theorem: 'vertical-angles' as const, answer: ['opposite rays', 'm∠BOD + m∠COB', 'Subtracting m∠COB']},
    {theorem: 'bisector-locus' as const, answer: ['If P = M', 'SAS gives congruence', 'On either exterior ray', 'off line AB', 'By SSS', 'Each is 90°']},
    {theorem: 'isosceles-base-angles' as const, answer: ['midpoint of BC', 'BM = CM', 'SSS', 'base angles ∠ABC and ∠BCA']},
    {theorem: 'triangle-midsegment' as const, answer: ['AD/AB = AE/AC = 1/2', 'SAS similarity', 'corresponding-angles theorem', 'DE = BC/2']},
    {theorem: 'median-concurrency' as const, answer: ['g = (a + b + c)/3', 'g − a = (2/3)(d − a)', 'g − b = (2/3)(e − b)',
        'g − c = (2/3)(f − c)', '2:1 ratio']},
    {theorem: 'opposite-sides' as const, answer: ['Draw AC', 'alternate interior angles', 'ASA', 'pairs AB with CD and BC with DA']},
    {theorem: 'opposite-angles' as const, answer: ['AD ∥ BC', 'AB ∥ CD', 'A + B = 180°', 'C + D = 180°', 'B + C = 180°', 'A = C', 'B = D']},
    {theorem: 'diagonal-bisection' as const, answer: ['∠BAO = ∠DCO', '∠ABO = ∠CDO', 'ASA gives △AOB ≅ △COD', 'AO = CO and BO = DO']},
    {theorem: 'rectangle-diagonals' as const, answer: ['Suppose the parallelogram is a rectangle', '△DAB ≅ △CBA by SAS',
        'Conversely, suppose AC = BD', '△DAB ≅ △CBA by SSS', 'AD ∥ BC', 'all four angles are right']}
])('uses the production proof leaf and gives general reasons for $theorem', ({theorem, answer}) => {
    const {data} = generator.generate({theorem});
    const payload: ViewRenderPayload<'euclidean-theorem-proof'> = {viewId: 'euclidean-theorem-proof',
        problem: {type: 'shape', data, labels: []}, targetLabels: [], seed: 1, isSolutionView: false};
    const question = renderToStaticMarkup(<EuclideanTheoremProofCore payload={payload}/>);
    expect(question).toContain('Write a direct proof valid for every figure');
    expect(question).not.toContain('Worked answer');
    const solution = renderToStaticMarkup(<EuclideanTheoremProofCore payload={{...payload, isSolutionView: true}}/>);
    expect(solution).toContain('Worked answer');
    for (const phrase of answer) expect(solution).toContain(phrase);
    expect(() => renderToStaticMarkup(<EuclideanTheoremProofCore payload={{...payload,
        problem: {...payload.problem, data: {...data, derivations: []}}}}/>)).toThrow();
});
