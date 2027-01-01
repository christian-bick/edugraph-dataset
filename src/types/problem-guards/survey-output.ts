import {type SurveyOutputCategory, type SurveyOutputGroup, type SurveyOutputProblem, surveyOutputTopics} from '../survey-output.ts';
import {isRecord} from './values.ts';

function group(value: unknown): value is SurveyOutputGroup {
    return value === 0 || value === 1;
}

function category(value: unknown): value is SurveyOutputCategory {
    return group(value) || value === 2;
}

export function isSurveyOutputProblem(value: unknown): value is SurveyOutputProblem {
    if (!isRecord(value) || value.kind !== 'survey-output' || typeof value.topic !== 'string' ||
        !Object.hasOwn(surveyOutputTopics, value.topic) || !Array.isArray(value.records) ||
        value.records.length < 10 || value.records.length > 14 || !isRecord(value.comparison)) return false;
    const {records, comparison} = value;
    const share = comparison.minimumShare;
    if (!group(comparison.group) || !category(comparison.category) || !Array.isArray(share) || share.length !== 2 ||
        !((share[0] === 1 && (share[1] === 2 || share[1] === 3)) || (share[0] === 2 && share[1] === 3))) return false;
    const rows = Array.from(records);
    if (!rows.every((row, index) => isRecord(row) && row.id === index + 1 && group(row.group) && category(row.category))) return false;
    return [0, 1].every(group => {
        const subset = rows.filter(row => row.group === group);
        return subset.length >= 5 && new Set(subset.map(row => row.category)).size === 3;
    });
}
