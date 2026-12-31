import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {vocabularyLikelihood} from '../../../../generators/statistics/chance-likelihood/vocabulary-domain.ts';
import type {ChanceLikelihoodInterpretationProblem} from '../../../../types/problems.ts';
import {EventChanceVocabularyCore} from './view.tsx';

const data = vocabularyLikelihood(0, [0, 1], 4);

function render(isSolutionView: boolean, problemData: ChanceLikelihoodInterpretationProblem = data, seed = 0) {
    return renderToStaticMarkup(<EventChanceVocabularyCore config={{}} payload={{
        viewId: 'event-chance-vocabulary',
        problem: {type: 'statistics', data: problemData, labels: []}, targetLabels: [], seed, isSolutionView
    }} />);
}

describe('qualitative chance vocabulary', () => {
    it.each([false, true])('shows every possible spinner color and the same three event conditions in solution mode %s', isSolutionView => {
        const markup = render(isSolutionView);
        const sectors = [...markup.matchAll(/data-sector="([^"]+)"/g)].map(([, color]) => color);
        expect(sectors).toEqual(['Blue', 'Red', 'Green', 'Yellow']);
        expect(markup).toContain('Land on blue, red, green, or yellow');
        expect(markup).toContain('Land on blue or red');
        expect(markup).toContain('Land on orange');
        expect(markup.match(/data-role="chance-vocabulary-event"/g)).toHaveLength(3);
    });

    it('uses an open question and reveals the three statuses and the supporting outcomes only in solution', () => {
        const question = render(false);
        const solution = render(true);
        expect(question).toContain('Describe the chance of each event in words.');
        expect(question).not.toMatch(/Certain|Possible but not certain|Impossible|event-chance-answer/);
        expect(solution).toContain('>Certain</div>');
        expect(solution).toContain('Every color on the spinner matches.');
        expect(solution).toContain('>Possible but not certain</div>');
        expect(solution).toContain('Only blue and red match.');
        expect(solution).toContain('>Impossible</div>');
        expect(solution).toContain('No color on the spinner matches.');
        expect(solution).not.toMatch(/assigned probability|probability-scale/i);
    });

    it('keeps the correct chance connected to its event when display order changes', () => {
        const rows = [...render(true, data, 1).matchAll(/data-role="chance-vocabulary-event">(.*?)<\/tr>/g)].map(([, row]) => row);
        expect(rows[0]).toContain('Land on blue or red');
        expect(rows[0]).toContain('Possible but not certain');
        expect(rows[1]).toContain('Land on orange');
        expect(rows[1]).toContain('Impossible');
        expect(rows[2]).toContain('Land on blue, red, green, or yellow');
        expect(rows[2]).toContain('Certain');
    });

    it('rejects a partial assignment tuple that cannot support all three statuses', () => {
        expect(() => render(false, {...data, vocabularyEvents: [data.assignment, data.assignment, data.vocabularyEvents[2]]}))
            .toThrow('Expected one spinner and three matching event subsets');
    });
});
