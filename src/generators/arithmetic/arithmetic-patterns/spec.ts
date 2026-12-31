import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedProfiles} from '../../weighted-profiles.ts';
import {patternProfiles} from './range-profile.ts';

export const spec: GeneratorSpec<typeof ArithmeticPatternsGeneratorSchema> = {
    generatorId: 'arithmetic-patterns',
    // Every task uses the binary rule and a one-digit step, factor or property operand.
    generalLabels: [Scope.IntegerNumbers, Scope.Base10, Scope.NumbersWithoutNegatives,
        Scope.TwoOperands, Scope.SingleDigitSmallestOperand]
};

const alternatives = (predicate: (labels: string[]) => boolean) =>
    patternProfiles.map(({labels}) => labels).filter(predicate);

export const ArithmeticPatternsGeneratorSchema = {
    profile: weightedProfiles(patternProfiles, [
        {whenNone: [Area.EmergentFeatureRecognition],
            alternatives: alternatives(labels => !labels.includes(Area.EmergentFeatureRecognition))},
        {whenAll: [Area.EmergentFeatureRecognition], whenNone: [Area.PatternGeneration],
            alternatives: alternatives(labels => !labels.includes(Area.PatternGeneration))},
        {whenNone: [Area.CommutativeLaw, Area.AssociativeLaw, Area.DistributiveLaw,
            Scope.NumbersWithZero, Scope.ThreeOperands, Scope.FourOperands],
            alternatives: patternProfiles.filter(({value}) => !value.property).map(({labels}) => labels)}
    ])
} as const;

export type ArithmeticPatternsGeneratorConfig = ConfigFromSchema<typeof ArithmeticPatternsGeneratorSchema>;
