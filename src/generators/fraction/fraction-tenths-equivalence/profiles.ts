import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';

export const tenthsProfiles = ([
    {magnitude: 'unit-tenth', first: 1, count: 1, mass: 1 / 9},
    {magnitude: 'non-unit-tenths', first: 2, count: 8, mass: 8 / 9},
    {magnitude: 'equal-whole', first: 10, count: 1, mass: 1}
] as const).map(profile => ({...profile, labels: requiredNumberLabels([
    {form: 'fraction', numerator: profile.first, denominator: 10},
    {form: 'fraction', numerator: profile.first * 10, denominator: 100},
    {form: 'integer', value: 10}
])}));
