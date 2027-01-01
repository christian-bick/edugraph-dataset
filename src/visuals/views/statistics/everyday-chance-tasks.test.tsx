import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {EverydayChanceCasesGenerator} from '../../../generators/statistics/everyday-chance-cases/generator.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {EverydayEventDescriptionCore} from './everyday-event-description/view.tsx';
import {ReportedRiskDescriptionCore} from './reported-risk-description/view.tsx';

const generator = new EverydayChanceCasesGenerator();
it.each(['report', 'experiment'] as const)('projects the complete %s case to both task identities', profile => {
    const {data} = generator.generate({profile});
    const render = (viewId: 'everyday-event-description' | 'reported-risk-description', solved: boolean) => {
        const payload = {
            problem: {type: 'statistics' as const, data, labels: []}, targetLabels: [], seed: 1, isSolutionView: solved, viewId
        } satisfies ViewRenderPayload<typeof viewId>;
        return viewId === 'everyday-event-description'
            ? renderToStaticMarkup(<EverydayEventDescriptionCore payload={{...payload, viewId}} />)
            : renderToStaticMarkup(<ReportedRiskDescriptionCore payload={{...payload, viewId}} />);
    };
    const question = render('everyday-event-description', false);
    expect(question).not.toContain('case-event-outcomes');
    if (profile === 'experiment') {
        expect(question).toContain('data-role="case-apparatus"');
        expect(question).not.toContain(data.trial);
        expect(question).not.toContain(data.outcomes.map(({label}) => label).join(', '));
    }
    const event = render('everyday-event-description', true);
    for (const mark of ['case-trial', 'case-outcomes', 'case-event-outcomes']) expect(event).toContain(mark);
    expect(event).toContain(data.trial);
    expect(render('reported-risk-description', false)).not.toContain('explained-risk');
    const report = render('reported-risk-description', true);
    expect(report).toContain('explained-risk');
    expect(report).toContain(data.report.percent + '%');
    expect(report).toContain(data.report.subject);
    expect(report).toContain(data.report.interval);
    expect(report).toContain('Other outcomes remain possible');
});
