import type {SurveyPlanningTopic} from '../../../types/survey-planning.ts';

export const surveyTopics: Record<SurveyPlanningTopic, {decision: string; question: string}> = {
    'library-books': {
        decision: 'The school library is choosing what type of book to add next.',
        question: 'Which of these types of books would you most like to borrow? Choose one option.'
    },
    'break-activities': {
        decision: 'The student council is choosing a new activity to offer at break time.',
        question: 'Which of these activities would you most like to do at break time? Choose one option.'
    },
    'school-clubs': {
        decision: 'The school can offer one more after-school club and wants students’ preferences.',
        question: 'Which of these clubs would you most like to join? Choose one option.'
    },
    'class-trip': {
        decision: 'The teachers are choosing a destination for a class trip.',
        question: 'Which of these places would you prefer to visit on a class trip? Choose one option.'
    }
};
