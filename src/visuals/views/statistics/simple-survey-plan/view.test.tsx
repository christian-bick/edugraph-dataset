import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {type SurveyPlanningProblem, type SurveyPlanningTopic, surveyResponseOptions} from '../../../../types/survey-planning.ts';
import {SimpleSurveyPlanCore} from './view.tsx';

function render(data: SurveyPlanningProblem, isSolutionView: boolean) {
    return renderToStaticMarkup(<SimpleSurveyPlanCore config={{}} payload={{
        viewId: 'simple-survey-plan', problem: {type: 'statistics', data, labels: []},
        seed: 1, targetLabels: [], isSolutionView
    }} />);
}

const questions = [
    ['library-books', 'Which of these types of books would you most like to borrow?'],
    ['break-activities', 'Which of these activities would you most like to do at break time?'],
    ['school-clubs', 'Which of these clubs would you most like to join?'],
    ['class-trip', 'Which of these places would you prefer to visit on a class trip?']
] as const satisfies readonly (readonly [SurveyPlanningTopic, string])[];

describe('plan a sample survey in writing', () => {
    it.each(questions)('asks the learner to compose all three steps for %s and reveals one coherent sample plan only in solution',
        (topic, neutralQuestion) => {
            const data = {
                kind: 'survey-planning', topic, studentsPerClass: 24, samplePerClass: 4,
                responseOptions: [...surveyResponseOptions[topic], 'None of these']
            } as const;
            const question = render(data, false), solution = render(data, true);
            expect(question).toContain('Classes A, B and C');
            expect(question).toContain('Each class has 24 students');
            expect(question.match(/data-role="response-option"/g)).toHaveLength(4);
            expect(solution.match(/data-role="response-option"/g)).toHaveLength(4);
            expect(question).toContain('Choose a smaller group of students to ask.');
            expect(question).toContain('Write a fair question you will ask everyone.');
            expect(question).toContain('Explain how you will record one response per person.');
            expect(question).not.toContain(neutralQuestion);
            expect(question).not.toContain('data-role="survey-sample"');
            expect(question).not.toContain('data-role="survey-recording"');
            expect(solution).toContain(neutralQuestion);
            expect(solution).toContain('Draw 4 different students at random from each class list.');
            expect(solution).toContain('one row for their choice');
            expect(solution).toContain('Keep repeated choices');
            expect(solution).toContain('Example blank response record');
        });
});
