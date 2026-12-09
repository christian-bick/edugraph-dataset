import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {SampleParameterEstimatesGenerator} from '../../../generators/statistics/sample-parameter-estimates/generator.ts';
import models from '../../../generators/statistics/model-reference-outcomes/generator.ts';
import {SampleInferenceExplanation} from './sample-inference-explanation/view.tsx';
import {ModelConsistencyJudgment} from './model-consistency-judgment/view.tsx';

it('explains inference on every compatible Grade 7 and high school sample record', () => {
    const samples = new SampleParameterEstimatesGenerator();
    for (const evidence of ['estimate', 'inference'] as const)
        for (let seed = 0; seed < 6; seed++) {
            setSeed(seed);
            const {data} = samples.generate({evidence});
            const q = renderToStaticMarkup(<SampleInferenceExplanation data={data} answer={false} />),
                s = renderToStaticMarkup(<SampleInferenceExplanation data={data} answer />);
            expect(q).toContain('unknown population parameter');
            expect(q).toContain('independent random digits');
            expect(s).toContain('same chance of selection');
            expect(s).toContain('population parameter stays fixed');
        }
});
it.each(['computed', 'simulated'] as const)(
    'presents the %s evidence, specified protocol and qualified decision',
    evidence => {
        for (const reference of ['simulated', 'computed'] as const) {
            const {data} = models.generate({reference});
            const q = renderToStaticMarkup(<ModelConsistencyJudgment data={data} evidence={evidence} answer={false} />),
                s = renderToStaticMarkup(<ModelConsistencyJudgment data={data} evidence={evidence} answer />);
            expect(q).toContain(evidence === 'simulated' ? 'Simulated runs' : 'Possible sequences');
            expect(q).toContain('fixed a run of exactly');
            expect(q).not.toContain('Worked answer');
            expect(s).toContain('Their frequencies sum to');
            expect(s).toContain(evidence === 'simulated' ? 'an estimated fraction' : 'an exact probability');
        }
    }
);
