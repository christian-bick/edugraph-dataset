import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import margins from '../../../generators/statistics/sampling-error-simulations/generator.ts';
import treatments from '../../../generators/statistics/randomized-treatment-outcomes/generator.ts';
import {PopulationSamplingFramesGenerator} from '../../../generators/statistics/population-sampling-frames/generator.ts';
import studies from '../../../generators/statistics/study-design-cases/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {StatisticalReportCritique} from './statistical-report-critique/view.tsx';
import {SimulatedMargin} from './simulated-margin-construction/view.tsx';
import {TreatmentTask} from './treatment-outcome-tasks.tsx';
const frames = new PopulationSamplingFramesGenerator();
it.each(['mean', 'proportion'] as const)('separates the observed and replicated %s survey estimates', statistic => {
    const {data} = margins.generate({statistic});
    const q = renderToStaticMarkup(<SimulatedMargin data={data} answer={false} />),
        s = renderToStaticMarkup(<SimulatedMargin data={data} answer />);
    expect(q).toContain('smallest margin');
    expect(q).not.toContain('Worked answer');
    expect(s).toContain('strictly below');
    expect(s).toContain('represents the commuters');
});
it.each(['mean', 'proportion', 'randomization'] as const)(
    'uses the same %s trial in comparison and randomization questions',
    profile => {
        const {data} = treatments.generate({profile});
        for (const task of ['compare', 'test'] as const) {
            const q = renderToStaticMarkup(<TreatmentTask data={data} task={task} answer={false} />),
                s = renderToStaticMarkup(<TreatmentTask data={data} task={task} answer />);
            expect(q).not.toContain('Worked answer');
            expect(q).toContain('equally likely');
            expect(q).toContain(task === 'test' ? 'prespecified tail' : 'sign and size');
            expect(s).toContain(task === 'test' ? 'reallocations' : 'Group A:');
        }
    }
);
it('lets the reader independently judge source claims about the population, causality and precision', () => {
    const data = [
        frames.generate().data,
        studies.generate({focus: 'association'}).data,
        margins.generate({statistic: 'mean'}).data
    ];
    for (const d of data) {
        const q = renderToStaticMarkup(<StatisticalReportCritique data={d} answer={false} />),
            s = renderToStaticMarkup(<StatisticalReportCritique data={d} answer />);
        expect(q).toContain('<blockquote');
        expect(q).toContain('evidence warrant');
        expect(q).not.toContain('Worked answer');
        expect(s).toContain('Worked answer');
    }
    for (let seed = 0; seed < 10; seed++) {
        setSeed(seed);
        const d = frames.generate().data;
        expect(d.restrictedFrame.length).toBe(d.size);
        expect(d.restrictedFrame.every(i => d.roster.find(p => p.id === i)?.group === 'later-transport')).toBe(true);
    }
});
