import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {measurementOperationRelationScopes} from '../measurement-operation-relations.ts';
import {choicesForRelation, denominatorFor, measurementLinePlotProfiles, numberChoices,
    originalDenominators, profileLabels} from './profiles.ts';

const mappings = measurementLinePlotProfiles.map(({labels, profile, mass}) => [labels, profile, mass] as const);
const restrictions = [
    ...originalDenominators.map(({label, alternatives}) => ({whenAll: [label], alternatives})),
    // Every candidate must prove the requested relation on the operands of the calculation.
    ...measurementOperationRelationScopes.map(label => ({whenAll: [label], alternatives: choicesForRelation(label)}))
];

export const spec: GeneratorSpec<typeof MeasurementLinePlotProblemsGeneratorSchema> = {
    generatorId: 'measurement-line-plot-problems',
    compatibility: [{
        id: 'measurement-line-plot-original-denominator',
        dependencies: [...profileLabels.map(label => ({scope: 'generator' as const, label})),
            ...originalDenominators.map(({label}) => ({scope: 'target' as const, label}))],
        predicate: labels => {
            const original = denominatorFor(profileLabels.filter(label => labels.exact('generator', label)));
            return original !== undefined && originalDenominators.every(({label, denominator}) =>
                !labels.exact('target', label) || original === denominator);
        }
    }],
    generalLabels: [Area.StatisticalVariable, Scope.SingleFrameOfReference]
};

export const MeasurementLinePlotProblemsGeneratorSchema = {
    numberProfile: [profileLabels, selectWeightedLabelSetMap(mappings, {restrictions}), numberChoices]
} as const;
export type MeasurementLinePlotProblemsGeneratorConfig = ConfigFromSchema<typeof MeasurementLinePlotProblemsGeneratorSchema>;
