import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {CircleMeasureRelationProblem} from '../../../types/problems.ts';
import {CircleFormulaRecallCore} from './circle-formula-recall/view.tsx';
import {CircleMeasureCalculationCore} from './circle-measure-calculation/view.tsx';
import {CircleMeasureInversionCore} from './circle-measure-inversion/view.tsx';
import {CircleAreaCircumferenceDerivationCore} from './circle-area-circumference-derivation/view.tsx';

const radius = {numerator: 7, denominator: 2};
const diameter = {numerator: 7, denominator: 1};
const base = {kind: 'circle-measure-relations', dimension: 'diameter', site: 'garden', radius, diameter,
    areaPiCoefficient: {numerator: 49, denominator: 4}, circumferencePiCoefficient: diameter} as const;
const payload = <View extends Parameters<typeof CircleFormulaRecallCore>[0]['payload']['viewId'] | Parameters<typeof CircleMeasureCalculationCore>[0]['payload']['viewId']
    | Parameters<typeof CircleMeasureInversionCore>[0]['payload']['viewId'] | Parameters<typeof CircleAreaCircumferenceDerivationCore>[0]['payload']['viewId'],
    Profile extends CircleMeasureRelationProblem['profile']>(viewId: View, profile: Profile, isSolutionView: boolean) =>
    ({viewId, isSolutionView, seed: 1, targetLabels: [], problem: {type: 'shape' as const, labels: [], data: {...base, profile}}});

it.each([['area', 'A = πr²', '(49/4)π m²'], ['circumference', 'C = 2πr = πd', '7π m']] as const)(
    'recalls and uses the exact %s formula without disclosing it in the question', (profile, formula, result) => {
        expect(renderToStaticMarkup(<CircleFormulaRecallCore payload={payload('circle-formula-recall', profile, false)} />)).not.toContain(formula);
        expect(renderToStaticMarkup(<CircleFormulaRecallCore payload={payload('circle-formula-recall', profile, true)} />)).toContain(formula);
        expect(renderToStaticMarkup(<CircleMeasureCalculationCore payload={payload('circle-measure-calculation', profile, false)} />)).toContain('diameter of 7 m');
        expect(renderToStaticMarkup(<CircleMeasureCalculationCore payload={payload('circle-measure-calculation', profile, true)} />)).toContain(result);
    });

it('takes the positive square root of the exact area coefficient and then doubles it', () => {
    const question = renderToStaticMarkup(<CircleMeasureInversionCore payload={payload('circle-measure-inversion', 'area', false)} />);
    expect(question).not.toContain('positive square root');
    const solution = renderToStaticMarkup(<CircleMeasureInversionCore payload={payload('circle-measure-inversion', 'area', true)} />);
    expect(solution).toContain('positive square root');
    expect(solution).toContain('d = 2 × 7/2 = 7 m');
    expect(renderToStaticMarkup(<CircleMeasureInversionCore payload={payload('circle-measure-inversion', 'circumference', true)} />)).toContain('Divide both sides');
});

it('uses a finer rearrangement to show a rectangular limit without revealing it in question mode', () => {
    const render = (mode: boolean) => renderToStaticMarkup(<CircleAreaCircumferenceDerivationCore payload={payload('circle-area-circumference-derivation', 'area-circumference', mode)} />);
    expect(render(false)).not.toContain('sector-rearrangement-solution');
    expect(render(true)).toContain('16 sectors rearranged');
    expect(render(true)).toContain('A = (C/2)r = (2πr/2)r = πr²');
});

it('retains the given circle and dimension in both formula prompts', () => {
    const recall = renderToStaticMarkup(<CircleFormulaRecallCore payload={payload('circle-formula-recall', 'circumference', false)} />);
    const derivation = renderToStaticMarkup(<CircleAreaCircumferenceDerivationCore payload={payload('circle-area-circumference-derivation', 'area-circumference', false)} />);
    expect(recall).toContain('circular garden');
    expect(recall).toContain('d = 7 m');
    expect(derivation).toContain('circular garden has a diameter of 7 m');
});
