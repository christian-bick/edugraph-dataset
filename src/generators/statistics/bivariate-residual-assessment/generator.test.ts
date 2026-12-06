import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isBivariateResidualAssessmentProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateResidualAssessmentGenerator} from './generator.ts';

it('draws balanced small residuals and large gaps on either side of a biased line', () => {
    const generator = new BivariateResidualAssessmentGenerator();
    const verdicts = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isBivariateResidualAssessmentProblem(data)).toBe(true);
        const {above, below, largestGap} = data.fitEvidence;
        if (above === 0 || below === 0) {
            expect(above + below).toBe(8);
            expect(largestGap).toBeGreaterThanOrEqual(7);
            verdicts.add(above === 0 ? 'overpredicts' : 'underpredicts');
        } else {
            expect(largestGap).toBeLessThanOrEqual(2);
            verdicts.add('close');
        }
        expect(isBivariateResidualAssessmentProblem({...data, fitEvidence: {...data.fitEvidence, largestGap: 0}})).toBe(false);
    }
    expect(verdicts).toEqual(new Set(['close', 'overpredicts', 'underpredicts']));
});
