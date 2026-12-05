import {Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {rationalLineProfiles} from './profiles.ts';

export const spec: GeneratorSpec = {generatorId: 'rational-numberline-values', generalLabels: [Scope.NumbersWithZero]};

const choices = rationalLineProfiles.map(({labels, value, weight}) => [labels, value, weight] as const);
export const RationalNumberlineValuesGeneratorSchema = {
    numberProfile: [[...new Set(choices.flatMap(([labels]) => labels))], selectWeightedLabelSetMap(choices, {restrictions: [
        // A unit-fraction positioning request must locate 1/d. A 1/d step alone is insufficient.
        {whenAll: [Scope.UnitFractions], whenNone: [Scope.NonUnitFractions, Scope.ImproperFractions],
            alternatives: rationalLineProfiles.filter(({value, rows}) => value.numberKind === 'fraction'
                && rows.every(row => row.point - (value.signDomain === 'signed' ? row.radius : 0) === 1)).map(({labels}) => labels)},
        {whenNone: [Scope.NumbersWithNegatives], alternatives: rationalLineProfiles.filter(({value}) =>
            value.signDomain === 'nonnegative').map(({labels}) => labels)},
        {relation: 'capability', whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers, Scope.DecimalNumbers],
            alternatives: rationalLineProfiles.filter(({value}) => value.numberKind === 'integer').map(({labels}) => labels)}
    ]}), choices.map(([labels]) => labels)]
} as const;

export type RationalNumberlineValuesGeneratorConfig = ConfigFromSchema<typeof RationalNumberlineValuesGeneratorSchema>;
