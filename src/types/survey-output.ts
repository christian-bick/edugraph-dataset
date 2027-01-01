export const surveyOutputTopics = {
    'travel-mode': {population: 'students surveyed at the school entrance', groupName: 'Year group',
        groups: ['Year 7', 'Year 8'], variable: 'Travel mode', categories: ['Walk', 'Bicycle', 'Bus']},
    'library-visit': {population: 'visitors surveyed at the library', groupName: 'Visit period',
        groups: ['Morning', 'Afternoon'], variable: 'Main activity', categories: ['Borrow', 'Study', 'Browse']},
    'club-choice': {population: 'students surveyed at the club fair', groupName: 'Session',
        groups: ['Monday', 'Tuesday'], variable: 'First choice', categories: ['Robotics', 'Music', 'Sports']}
} as const;

export type SurveyOutputTopic = keyof typeof surveyOutputTopics;
export type SurveyOutputGroup = 0 | 1;
export type SurveyOutputCategory = 0 | 1 | 2;
export type SurveyOutputRecord = Readonly<{id: number; group: SurveyOutputGroup; category: SurveyOutputCategory}>;

export type SurveyOutputProblem = Readonly<{
    kind: 'survey-output';
    topic: SurveyOutputTopic;
    records: readonly SurveyOutputRecord[];
    comparison: Readonly<{group: SurveyOutputGroup; category: SurveyOutputCategory;
        minimumShare: readonly [1, 3] | readonly [1, 2] | readonly [2, 3]}>;
}>;

export function surveyOutputCounts(records: readonly SurveyOutputRecord[]): readonly [number, number, number] {
    const counts: [number, number, number] = [0, 0, 0];
    for (const record of records) counts[record.category]++;
    return counts;
}
