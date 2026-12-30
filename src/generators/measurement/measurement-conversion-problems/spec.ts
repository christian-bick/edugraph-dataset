import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {measurementConversionUnitPairSchema} from '../conversion-schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {permitsStoryNumericProfile, resolveStoryNumericProfile, resolveStoryNumberKind,
    storyNumericChoices, storyNumericLabels, storyRangeContext, storyNumericProfileFromLabels} from './range-profile.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-conversion-problems',
    generalLabels: [
        Area.Equation,
        Area.UnitScaleRelation, Scope.MultipleFramesOfReference,
        Area.Addition,
        Scope.MultiStep,
        Scope.ThreeOperands,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ],
    compatibility: [generatorLabelRule('conversion-story-canonical-range', [...storyNumericLabels, ...storyRangeContext], selected => {
        const labels = [...storyNumericLabels, ...storyRangeContext].filter(selected);
        const profile = storyNumericProfileFromLabels(labels);
        return profile !== undefined && permitsStoryNumericProfile(labels, profile);
    })]
};

export const MeasurementConversionProblemsGeneratorSchema = {
    unitPair: measurementConversionUnitPairSchema,
    numberKind: [
        [Scope.IntegerNumbers, Scope.DecimalNumbers],
        resolveStoryNumberKind
    ],
    numericProfile: [storyNumericLabels, resolveStoryNumericProfile, storyNumericChoices]
} as const;

export type MeasurementConversionProblemsGeneratorConfig = ConfigFromSchema<
    typeof MeasurementConversionProblemsGeneratorSchema
>;
