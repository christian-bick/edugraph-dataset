import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedProfiles} from '../../weighted-profiles.ts';
import {integerStrategyLabels} from '../integer-strategy-labels.ts';
import {factInversionProfiles} from './fact-inversion-profile.ts';
import {strategyWidthGroups} from './width-groups.ts';

const strategyProfiles = [
    [[Area.AdditionMakeTen, Scope.SingleDigitSmallestOperand], 'addition-make-ten'],
    [[Area.AdditionNearDoubles, Scope.SingleDigitSmallestOperand], 'addition-near-doubles'],
    [[Area.AdditionNearDoubles, Scope.MultipleDigitSmallestOperand], 'addition-near-doubles'],
    [[Area.AdditionCompensation, Scope.SingleDigitLargestOperand], 'addition-compensation-single'],
    [[Area.AdditionCompensation, Scope.MultipleDigitLargestOperand], 'addition-compensation-multiple'],
    [[Area.SubtractionCompensation, Scope.SingleDigitLargestOperand], 'subtraction-compensation-single'],
    [[Area.SubtractionCompensation, Scope.MultipleDigitLargestOperand], 'subtraction-compensation-multiple'],
    [[Area.SubtractionMakeTen, Scope.TwoDigitLargestOperand], 'subtraction-make-ten'],
    [[Area.SubtractionThinkAddition, Scope.MultipleDigitLargestOperand], 'subtraction-think-addition']
] as const;

const bands = canonicalRangeProfiles.filter(({range}) => range.max <= 1000 && [0, 5].includes(range.min));
export const strategyChoices = strategyProfiles.flatMap(([[area, width], strategy]) =>
    bands.flatMap(({labels: bounds, range}) => {
        if (strategy === 'addition-near-doubles' && (width === Scope.SingleDigitSmallestOperand) !== (range.max <= 20)) return [];
        return strategyWidthGroups(strategy, range).map(({labels, weight}, group) => ({
            labels: [...new Set([area, width, ...bounds, ...labels])], value: {strategy, range, group}, weight
        }));
    }));

// A request about the original operands cannot be satisfied by a single-digit intermediate alone.
const originalWidths = [Area.AdditionNearDoubles, Area.AdditionCompensation, Area.SubtractionCompensation].map(area => {
    const smallest = area === Area.AdditionNearDoubles;
    const single = smallest ? Scope.SingleDigitSmallestOperand : Scope.SingleDigitLargestOperand;
    const multiple = smallest ? Scope.MultipleDigitSmallestOperand : Scope.MultipleDigitLargestOperand;
    return {whenAll: [area, single], whenNone: [multiple], alternatives: strategyChoices
        .filter(({labels}) => labels.includes(area) && !labels.includes(multiple)).map(({labels}) => labels)};
});

export const spec: GeneratorSpec = {
    generatorId: 'integer-add-subtract-strategies',
    generalLabels: integerStrategyLabels
};

type StrategyProfile = (typeof strategyChoices)[number]['value'] | (typeof factInversionProfiles)[number]['value'];

export const IntegerAddSubtractStrategiesGeneratorSchema = {
    profile: weightedProfiles<StrategyProfile>([...strategyChoices, ...factInversionProfiles], [
        ...originalWidths,
        {whenNone: [Area.Equation], alternatives: strategyChoices.map(({labels}) => labels)}
    ])
} as const;

export type IntegerAddSubtractStrategiesGeneratorConfig = ConfigFromSchema<typeof IntegerAddSubtractStrategiesGeneratorSchema>;
