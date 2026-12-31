import {afterEach, describe, expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isSurveyPlanningProblem} from '../../../types/problem-guards/survey-planning.ts';
import {surveyResponseOptions} from '../../../types/survey-planning.ts';
import {SurveyPlanningGenerator} from './generator.ts';

const generator = new SurveyPlanningGenerator();
afterEach(() => vi.restoreAllMocks());

describe('finite survey-planning cases', () => {
    it('reaches every decision, population size and corresponding strict subset', () => {
        const topics = Object.keys(surveyResponseOptions);
        const counts = [18, 24, 30];
        const random = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        for (const [topicIndex, topic] of topics.entries()) {
            for (const [sizeIndex, size] of counts.entries()) {
                random.mockReturnValueOnce((topicIndex + 0.5) / topics.length).mockReturnValueOnce((sizeIndex + 0.5) / counts.length);
                const {data} = generator.generate({});
                expect(isSurveyPlanningProblem(data)).toBe(true);
                expect(data.topic).toBe(topic);
                expect(data.studentsPerClass).toBe(size);
                expect(data.samplePerClass).toBe(size / 6);
                expect(new Set(data.responseOptions).size).toBe(4);
                seen.add(JSON.stringify(data));
            }
        }
        expect(seen.size).toBe(12);
    });

    it('replays the same design from the same seed', () => {
        rng.setSeed('school survey');
        const reference = generator.generate({});
        rng.setSeed('school survey');
        expect(generator.generate({})).toEqual(reference);
    });

    it('rejects invalid configuration and a census disguised as a sample', () => {
        expect(() => generator.generate(null as never)).toThrow();
        const {data} = generator.generate({});
        expect(isSurveyPlanningProblem({...data, samplePerClass: data.studentsPerClass})).toBe(false);
    });
});
