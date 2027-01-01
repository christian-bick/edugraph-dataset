import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isSurveyOutputProblem} from '../../../types/problem-guards/survey-output.ts';
import {surveyOutputCounts} from '../../../types/survey-output.ts';
import {SurveyOutputGenerator} from './generator.ts';

const generator = new SurveyOutputGenerator();

it('draws reproducible varied surveys and preserves all records in every tally', () => {
    const topics = new Set(), decisions = new Set(), sizes = new Set();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const first = generator.generate({});
        setSeed(seed);
        expect(generator.generate({})).toEqual(first);
        const {data} = first;
        expect(isSurveyOutputProblem(data)).toBe(true);
        expect(surveyOutputCounts(data.records).reduce((sum, count) => sum + count, 0)).toBe(data.records.length);
        const rows = data.records.filter(row => row.group === data.comparison.group);
        const count = rows.filter(row => row.category === data.comparison.category).length;
        const [n, d] = data.comparison.minimumShare;
        expect(surveyOutputCounts(rows)[data.comparison.category]).toBe(count);
        topics.add(data.topic);
        decisions.add(count * d >= rows.length * n);
        sizes.add(data.records.length);
    }
    expect(topics.size).toBe(3);
    expect(decisions).toEqual(new Set([true, false]));
    expect(sizes.size).toBe(5);
});

it('rejects invalid filters, row identifiers, category assignments and incomplete group records', () => {
    const {data} = generator.generate({});
    for (const candidate of [
        null, {kind: 'other'}, {...data, topic: 'missing'}, {...data, records: data.records.slice(0, 4)},
        {...data, records: [{...data.records[0], id: 2}, ...data.records.slice(1)]},
        {...data, records: [{...data.records[0], category: 4}, ...data.records.slice(1)]},
        {...data, records: data.records.map(row => ({...row, group: 0}))},
        {...data, comparison: {...data.comparison, minimumShare: [2, 1]}},
        {...data, comparison: {...data.comparison, group: 2}}
    ]) expect(isSurveyOutputProblem(candidate)).toBe(false);
});
