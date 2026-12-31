import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedProfiles} from '../../weighted-profiles.ts';
import {storyNumericProfiles} from './range-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-conversion-problems',
    generalLabels: [
        Area.Equation, Area.UnitScaleRelation, Scope.MultipleFramesOfReference,
        Area.Addition, Scope.MultiStep, Scope.TwoOperands,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};

export const MeasurementConversionProblemsGeneratorSchema = {
    profile: weightedProfiles(storyNumericProfiles)
} as const;

export type MeasurementConversionProblemsGeneratorConfig = ConfigFromSchema<
    typeof MeasurementConversionProblemsGeneratorSchema
>;
