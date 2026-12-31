import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';
import {byForm, byLaw, bySign, lawLabels, propertyProfiles, signedRationalChoices, variants, weights} from './profiles.ts';

export {propertyProfiles};

export const spec: GeneratorSpec = {generatorId: 'rational-property-relations', generalLabels: []};

// Completing numeric labels must preserve the requested law, number form and sign.
const resolveProfile = withLabelChoices(selectExactLabelSetMap(propertyProfiles), {
    kind: 'alternatives', alternatives: variants, weights,
    restrictions: [
        ...byLaw.map(({labels, alternatives}) => ({
            whenAll: labels,
            whenNone: lawLabels.filter(label => !labels.some(member => member === label)),
            alternatives
        })),
        ...byForm.map(({label, alternatives}) => ({whenAll: [label], alternatives})),
        ...bySign.map(({label, alternatives}) => ({whenAll: [label], alternatives})),
        {whenAll: [Scope.RationalNumbers], whenNone: [Area.ArithmeticEvaluation], alternatives: signedRationalChoices}
    ]
});

const supported = [...new Set(variants.flat())];
export const RationalPropertyRelationsGeneratorSchema = {
    profile: [supported, resolveProfile, variants]
} as const;
export type RationalPropertyRelationsGeneratorConfig = ConfigFromSchema<typeof RationalPropertyRelationsGeneratorSchema>;
export type PropertyStrategyProfile = NonNullable<RationalPropertyRelationsGeneratorConfig['profile']>;
