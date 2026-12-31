import {Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedProfiles} from '../../weighted-profiles.ts';
import {coinDenominations, currencyProfiles} from './range-profile.ts';
import type {CurrencyProfile} from './numeric-domain.ts';

export {coinDenominations};

export const spec: GeneratorSpec = {
    generatorId: 'currency-arithmetic',
    generalLabels: [
        Scope.Dollar, Scope.TwoOperands, Scope.SingleStep, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
    ]
};

export const CurrencyArithmeticGeneratorSchema = {
    profile: weightedProfiles<CurrencyProfile>(currencyProfiles, [
        {whenAll: [Scope.Coins], whenNone: coinDenominations, alternatives: []},
        ...[Scope.Coins, Scope.Banknotes].map(representation => ({
            whenNone: [representation],
            alternatives: currencyProfiles.filter(({labels}) => !labels.includes(representation)).map(({labels}) => labels)
        }))
    ])
} as const;

export type CurrencyArithmeticGeneratorConfig = ConfigFromSchema<typeof CurrencyArithmeticGeneratorSchema>;
