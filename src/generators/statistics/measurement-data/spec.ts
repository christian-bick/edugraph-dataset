import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap} from '../../../lib/resolvers.ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';

// SPEC-12 singleton proof: an explicit unit maps exactly; otherwise the raw fraction
// context selects inches and every other context selects centimeters. No draw is needed.
const resolveUnitScale = registerStaticResolver(exactResolver((labels: string[]): 'cm' | 'in' => {
    const exactScale = selectExactLabelMap([
        [Scope.CentimeterScale, 'cm'],
        [Scope.InchScale, 'in']
    ] as const)(labels);
    if (exactScale) return exactScale;
    return labels.includes(Scope.FractionNumbers) ? 'in' : 'cm';
}));
withLabelChoices(resolveUnitScale, {
    kind: 'alternatives',
    defaults: [
        {whenAll: [Scope.FractionNumbers], labels: [Scope.InchScale]},
        {labels: [Scope.CentimeterScale]}
    ],
    contextLabels: [Scope.FractionNumbers]
});

import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {measurementDataProfiles} from './profiles.ts';
import {measurementOperationRelationScopes} from '../measurement-operation-relations.ts';

const profileLabels = [...new Set(measurementDataProfiles.flatMap(entry => entry.labels))];
const originalKinds = [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.HalfFractions,
    Scope.QuarterFractions, Scope.EighthFractions] as const;
const kindNames = ['integer', 'fraction', 'half', 'quarter', 'eighth'] as const;
const profileResolver = selectWeightedLabelSetMap(measurementDataProfiles.map(entry =>
    [entry.labels, entry.profile, entry.mass] as const), {restrictions: [
        // Recording observations assesses no arithmetic operand relation.
        ...measurementOperationRelationScopes.map(label => ({whenAll: [label], alternatives: []})),
        ...originalKinds.map((label, index) => ({whenAll: [label], alternatives: measurementDataProfiles
            .filter(entry => entry.profile.kind === kindNames[index]).map(entry => entry.labels)})),
        {whenAll: [Scope.SingleFrameOfReference], alternatives: measurementDataProfiles
            .filter(entry => entry.profile.kind !== 'integer' && (entry.profile.kind !== 'fraction' || entry.profile.subdivisions === 8))
            .map(entry => entry.labels)},
        {whenNone: [Scope.SingleFrameOfReference], alternatives: measurementDataProfiles
            .filter(entry => entry.profile.kind !== 'fraction' || entry.profile.subdivisions === 4).map(entry => entry.labels)}
    ]});
withLabelChoices(profileResolver, {...profileResolver.labelChoices!, relation: 'capability'});

export const spec: GeneratorSpec<typeof MeasurementDataGeneratorSchema> = {
    generatorId: 'measurement-data',
    compatibility: [{
        id: 'measurement-original-kind-and-frame',
        dependencies: [...profileLabels.map(label => ({scope: 'generator' as const, label})),
            {scope: 'generator', label: Scope.SingleFrameOfReference},
            ...originalKinds.map(label => ({scope: 'target' as const, label}))],
        predicate: labels => {
            const selected = profileLabels.filter(label => labels.exact('generator', label));
            const profile = measurementDataProfiles.find(entry => entry.labels.length === selected.length
                && entry.labels.every(label => selected.includes(label)))?.profile;
            if (!profile || originalKinds.some((label, index) => labels.exact('target', label)
                && profile.kind !== kindNames[index])) return false;
            const singleFrame = labels.exact('generator', Scope.SingleFrameOfReference);
            return profile.kind === 'fraction' ? profile.subdivisions === (singleFrame ? 8 : 4)
                : profile.kind !== 'integer' || !singleFrame;
        }
    }],
    generalLabels: [Area.StatisticalVariable]
};

export const MeasurementDataGeneratorSchema = {
    numberProfile: [profileLabels, profileResolver,
        measurementDataProfiles.filter(entry => entry.profile.kind === 'integer' || entry.profile.kind === 'fraction')
            .map(entry => entry.labels)],
    unitScale: [[Scope.CentimeterScale, Scope.InchScale], resolveUnitScale,
        [[Scope.CentimeterScale], [Scope.InchScale]]],
    useSingleFrame: [[Scope.SingleFrameOfReference], hasLabel(Scope.SingleFrameOfReference)]
} as const;
export type MeasurementDataGeneratorConfig = ConfigFromSchema<typeof MeasurementDataGeneratorSchema>;
