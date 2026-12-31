import {Ability, Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {SurveyPlanningGenerator} from './generator.ts';
import {spec, SurveyPlanningGeneratorSchema} from './spec.ts';

describe('survey planning capabilities', () => {
    it('owns the question, sampled population and variable independently of the written task', () => {
        const claims = [Area.StatisticalQuestion, Area.SampleSurvey, Area.StatisticalVariable];
        const generator = new SurveyPlanningGenerator();
        expect(spec.generalLabels).toEqual(claims);
        expect(normalizeSchemaChoices(SurveyPlanningGeneratorSchema, claims, 'generator')).toEqual([]);
        setSeed('survey claims');
        const before = generateWithLabels(generator, claims);
        setSeed('survey claims');
        const after = generateWithLabels(generator, [...claims, Ability.ProcedureComposition, Ability.TextualArticulation]);
        expect(after).toEqual(before);
        expect(after?.labels).not.toContain(Ability.TextualArticulation);
    });
});
