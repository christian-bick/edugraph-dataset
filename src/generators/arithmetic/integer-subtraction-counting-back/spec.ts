import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {integerStrategyLabels} from '../integer-strategy-labels.ts';
import {countingStrategyProfiles} from '../counting-strategy-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'integer-subtraction-counting-back',
    generalLabels: [...integerStrategyLabels, Area.SubtractionCountingBack, Scope.SingleDigitSmallestOperand]
};
export const IntegerSubtractionCountingBackGeneratorSchema = {
    range: countingStrategyProfiles('subtraction')
} as const;
export type IntegerSubtractionCountingBackGeneratorConfig = ConfigFromSchema<typeof IntegerSubtractionCountingBackGeneratorSchema>;
