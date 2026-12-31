import {Area, Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {integerStrategyLabels} from '../integer-strategy-labels.ts';
import {countingStrategyProfiles} from '../counting-strategy-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'integer-addition-counting-on',
    generalLabels: [...integerStrategyLabels, Area.AdditionCountingOn, Scope.SingleDigitSmallestOperand]
};
export const IntegerAdditionCountingOnGeneratorSchema = {
    range: countingStrategyProfiles('addition')
} as const;
export type IntegerAdditionCountingOnGeneratorConfig = ConfigFromSchema<typeof IntegerAdditionCountingOnGeneratorSchema>;
