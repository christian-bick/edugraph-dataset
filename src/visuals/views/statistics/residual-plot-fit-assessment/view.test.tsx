import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {BivariateResidualAssessmentGenerator} from '../../../../generators/statistics/bivariate-residual-assessment/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {residualPlotRuns} from '../../../../types/bivariate-residual-plots.ts';
import {ResidualPlotFitAssessmentCore} from './view.tsx';

it('plots each observed-minus-predicted error at its own input, with a zero reference and evidence for the assessment', () => {
    const generator = new BivariateResidualAssessmentGenerator();
    const patterns = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        const {data} = generator.generate(), [a, b] = residualPlotRuns(data);
        expect(a.map(p => p.y)).toEqual(data.residuals.map(r => r.difference));
        expect(b.map(p => p.y)).toEqual(data.curvedComparison.map((p, i) => p.y - data.residuals[i]!.predicted));
        expect(Math.min(...b.map(p => p.y))).toBeLessThan(Math.min(b[0]!.y, b.at(-1)!.y));
        patterns.add(data.fitEvidence.above === 0 ? 'high' : data.fitEvidence.below === 0 ? 'low' : 'balanced');
        const render = (answer: boolean) => renderToStaticMarkup(<ResidualPlotFitAssessmentCore payload={{problem: {type: 'statistics', labels: [], data},
            seed, targetLabels: [], viewId: 'residual-plot-fit-assessment', isSolutionView: answer}}/>);
        expect(render(false)).not.toContain('Worked answer');
        expect((render(true).match(/<circle /g) ?? []).length).toBe(a.length + b.length);
        expect(render(true)).toContain('fall and then rise');
    }
    expect(patterns).toEqual(new Set(['balanced', 'low', 'high']));
});
