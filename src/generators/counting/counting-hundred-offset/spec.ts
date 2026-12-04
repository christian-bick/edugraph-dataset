import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {countingStepLabels} from '../counting-step-labels.ts';
import {hundredOffsetOperandProfile} from '../arithmetic-offset-schema.ts';
import {placeValueOffsetRule, placeValueOffsetSchema} from '../counting-offset-compatibility.ts';

export const spec: GeneratorSpec = {
    generatorId: 'counting-hundred-offset',
    compatibility: [placeValueOffsetRule(100)],
    generalLabels: countingStepLabels(100)
};
export const CountingHundredOffsetGeneratorSchema = placeValueOffsetSchema(100, hundredOffsetOperandProfile);
export type CountingHundredOffsetGeneratorConfig = ConfigFromSchema<typeof CountingHundredOffsetGeneratorSchema>;
