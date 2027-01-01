import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import {orderedDrawCounts, type TwoEventProbabilityProblem} from '../../../types/two-event-probability-problems.ts';
import {TwoEventProbabilityModelGeneratorSchema, type TwoEventProbabilityModelGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class TwoEventProbabilityModelGenerator implements ProblemGenerator<TwoEventProbabilityProblem, TwoEventProbabilityModelGeneratorConfig> {
    type = 'statistics' as const;
    schema = TwoEventProbabilityModelGeneratorSchema;

    generate(config: TwoEventProbabilityModelGeneratorConfig) {
        validateConfigFields('two-event-probability-model', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('two-event-probability-model', 'Choose an event relationship.');
        if (profile === 'stage-independence') {
            const stageDesign = {blue: integer(2, 6), orange: integer(2, 6)};
            const reversed = integer(0, 1) === 0;
            const context = integer(0, 1) === 0 ? 'cards' : 'tickets';
            const data: TwoEventProbabilityProblem = {profile, context, ...orderedDrawCounts(stageDesign, !reversed), reversed, stageDesign};
            return {data};
        }
        const groupA = integer(2, 6);
        const outsideA = integer(2, 6);
        const groupB = integer(2, 6);
        const outsideB = integer(2, 6);
        const change = integer(0, 1) === 0 ? 0 : integer(1, 3);
        const disjoint = profile === 'addition' && integer(0, 1) === 0;
        const both = disjoint ? 0 : groupA * groupB + change;
        const onlyA = groupA * outsideB - change;
        const onlyB = outsideA * groupB - change;
        const neither = outsideA * outsideB + change;
        const reversed = integer(0, 1) === 0;
        const context = integer(0, 1) === 0 ? 'cards' : 'tickets';
        const data: TwoEventProbabilityProblem = {profile, context, both, onlyA, onlyB, neither, reversed};
        return {data};
    }
}

export default new TwoEventProbabilityModelGenerator();
