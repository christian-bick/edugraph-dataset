import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap} from '../../../lib/resolvers.ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {measurementOperationRelationScopes} from '../measurement-operation-relations.ts';
import {measurementDataProfiles, matchesMeasurement, numberChoices, originalKinds,
    otherFrameChoices, profileLabels, singleFrameChoices} from './profiles.ts';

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

const mappings = measurementDataProfiles.map(({labels, profile, mass}) => [labels, profile, mass] as const);
const profileResolver = selectWeightedLabelSetMap(mappings, {
    restrictions: [
        // Recording observations assesses no arithmetic operand relation.
        ...measurementOperationRelationScopes.map(label => ({whenAll: [label], alternatives: []})),
        ...originalKinds.map(({label, alternatives}) => ({whenAll: [label], alternatives})),
        {whenAll: [Scope.SingleFrameOfReference], alternatives: singleFrameChoices},
        {whenNone: [Scope.SingleFrameOfReference], alternatives: otherFrameChoices}
    ]
});
withLabelChoices(profileResolver, {...profileResolver.labelChoices!, relation: 'capability'});

export const spec: GeneratorSpec<typeof MeasurementDataGeneratorSchema> = {
    generatorId: 'measurement-data',
    compatibility: [{
        id: 'measurement-original-kind-and-frame',
        dependencies: [...profileLabels.map(label => ({scope: 'generator' as const, label})),
            {scope: 'generator', label: Scope.SingleFrameOfReference},
            ...originalKinds.map(({label}) => ({scope: 'target' as const, label}))],
        predicate: query => matchesMeasurement(
            label => query.exact('generator', label),
            label => query.exact('target', label)
        )
    }],
    generalLabels: [Area.StatisticalVariable]
};

export const MeasurementDataGeneratorSchema = {
    numberProfile: [profileLabels, profileResolver, numberChoices],
    unitScale: [[Scope.CentimeterScale, Scope.InchScale], resolveUnitScale,
        [[Scope.CentimeterScale], [Scope.InchScale]]],
    useSingleFrame: [[Scope.SingleFrameOfReference], hasLabel(Scope.SingleFrameOfReference)]
} as const;
export type MeasurementDataGeneratorConfig = ConfigFromSchema<typeof MeasurementDataGeneratorSchema>;
