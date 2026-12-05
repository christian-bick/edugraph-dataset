import {Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {measurementLineProfiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'measurement-number-line',
    generalLabels: [Scope.NumbersWithoutNegatives, Scope.NumbersWithZero]
};

export const MeasurementNumberLineGeneratorSchema = {
    numberProfile: [[...new Set(measurementLineProfiles.flatMap(({labels}) => labels))],
        selectWeightedLabelSetMap(measurementLineProfiles.map(({labels, value, mass}) => [labels, value, mass] as const), {
            // Locating a fraction or decimal by counting intervals is not an integer-only measurement task.
            restrictions: [{relation: 'capability', whenAll: [Scope.IntegerNumbers],
                whenNone: [Scope.FractionNumbers, Scope.DecimalNumbers], alternatives: []},
            {whenAll: [Scope.UnitFractions], whenNone: [Scope.NonUnitFractions],
                alternatives: measurementLineProfiles.filter(({value, labels}) => value.numberKind === 'fraction'
                    && !labels.includes(Scope.NonUnitFractions)).map(({labels}) => labels)}]
        }),
        measurementLineProfiles.map(({labels}) => labels)]
} as const;

export type MeasurementNumberLineGeneratorConfig = ConfigFromSchema<typeof MeasurementNumberLineGeneratorSchema>;
