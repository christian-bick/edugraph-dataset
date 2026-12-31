import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {buildMixedPlaneFigure} from '../../../types/mixed-plane-figure.ts';
import {MixedPlaneView} from './mixed-plane-view.tsx';

const render = (measure: 'area' | 'perimeter', isSolutionView: boolean) => renderToStaticMarkup(<MixedPlaneView measure={measure} payload={{
    problem: {type: 'shape', data: buildMixedPlaneFigure('roof-and-cap', 6, 8, 4, 3), labels: []},
    viewId: 'mixed-plane-view', targetLabels: [], seed: 1, isSolutionView
}} />);

it('withholds both results and retains the radius and perpendicular height evidence', () => {
    expect(render('area', false)).not.toContain('area-result');
    expect(render('perimeter', false)).not.toContain('perimeter-result');
    expect(render('area', false)).toContain('d = 8 cm');
    expect(render('area', false)).toContain('4 cm');
});

it('gives exact area and exterior length, with different units and semicircle contributions', () => {
    expect(render('area', true)).toContain('Total area = 60 + 8π cm².');
    expect(render('perimeter', true)).toContain('Perimeter = 24 + 4π cm.');
    expect(render('perimeter', true).match(/data-role="exterior-segment"/g)).toHaveLength(4);
});
