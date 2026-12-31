/** Three genuine alternatives for a single categorical response. */
export const surveyResponseOptions = {
    'library-books': ['Mysteries', 'Comics', 'Science books'],
    'break-activities': ['Skipping', 'Drawing', 'Ball games'],
    'school-clubs': ['Chess', 'Gardening', 'Art'],
    'class-trip': ['Museum', 'Nature reserve', 'Science center']
} as const;

export type SurveyPlanningTopic = keyof typeof surveyResponseOptions;

/**
 * One decision about students in three equal-sized classes. The reference
 * sample takes the same strict subset from each class without replacement.
 */
export type SurveyPlanningProblem = Readonly<{
    kind: 'survey-planning';
    topic: SurveyPlanningTopic;
    studentsPerClass: number;
    samplePerClass: number;
    responseOptions: readonly [string, string, string, 'None of these'];
}>;
