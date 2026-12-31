import {Scope} from 'edugraph-ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {countingStepLabels} from '../counting-step-labels.ts';
import {arithmeticOffsetOperandProfile} from '../arithmetic-offset-schema.ts';
import {offsetWidths, placeValueOffsetRule, placeValueOffsetSchema} from '../counting-offset-compatibility.ts';

export const spec: GeneratorSpec<typeof CountingTenOffsetGeneratorSchema> = {
    inferredLabels: [{produces: [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand],
        infer: config => offsetWidths(10, config)}],
    generatorId: 'counting-ten-offset',
    compatibility: [placeValueOffsetRule(10)],
    generalLabels: countingStepLabels(10)
};
export const CountingTenOffsetGeneratorSchema = placeValueOffsetSchema(10, arithmeticOffsetOperandProfile);
export type CountingTenOffsetGeneratorConfig = ConfigFromSchema<typeof CountingTenOffsetGeneratorSchema>;
