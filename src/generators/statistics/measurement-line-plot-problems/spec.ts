import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema} from '../../../types/schema.ts';
import {measurementLinePlotProfiles} from './profiles.ts';
import {measurementLinePlotOperationRelations, measurementOperationRelationScopes} from '../measurement-operation-relations.ts';

const profileLabels = [...new Set(measurementLinePlotProfiles.flatMap(entry => entry.labels))];
const denominatorLabels = [Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions] as const;
const denominators = [2, 4, 8] as const;

export const spec: GeneratorSpec<typeof MeasurementLinePlotProblemsGeneratorSchema> = {
    generatorId: 'measurement-line-plot-problems',
    compatibility: [{id: 'measurement-line-plot-original-denominator',
        dependencies: [...profileLabels.map(label => ({scope: 'generator' as const, label})),
            ...denominatorLabels.map(label => ({scope: 'target' as const, label}))],
        predicate: labels => {
            const selected = profileLabels.filter(label => labels.exact('generator', label));
            const profile = measurementLinePlotProfiles.find(entry => entry.labels.length === selected.length
                && entry.labels.every(label => selected.includes(label)))?.profile;
            return !!profile && denominatorLabels.every((label, index) => !labels.exact('target', label)
                || profile.denominator === denominators[index]);
        }
    }],
    generalLabels: [Area.StatisticalVariable, Scope.SingleFrameOfReference]
};

export const MeasurementLinePlotProblemsGeneratorSchema = {
    numberProfile: [profileLabels, selectWeightedLabelSetMap(measurementLinePlotProfiles.map(entry =>
        [entry.labels, entry.profile, entry.mass] as const), {restrictions: [
        ...denominatorLabels.map((label, index) => ({
            whenAll: [label], alternatives: measurementLinePlotProfiles.filter(entry => entry.profile.denominator === denominators[index])
                .map(entry => entry.labels)
        })),
        // Fixed denominator leaves and background observations cannot establish an operand relation.
        // Exact target roots select only profiles whose entire native partition proves that relation.
        ...measurementOperationRelationScopes.map(label => ({whenAll: [label], alternatives: measurementLinePlotProfiles
            .filter(entry => entry.candidates.every(candidate => measurementLinePlotOperationRelations(candidate.data).includes(label)))
            .map(entry => entry.labels)}))
    ]}), measurementLinePlotProfiles.map(entry => entry.labels)]
} as const;
export type MeasurementLinePlotProblemsGeneratorConfig = ConfigFromSchema<typeof MeasurementLinePlotProblemsGeneratorSchema>;
