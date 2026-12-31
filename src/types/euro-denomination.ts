import type {EuroDenominationPair} from './problems.ts';

export const euroDenominationPair = Object.freeze({
    id: 'euro-cent', quantityKind: 'currency', scalingKind: 'magnitude', largerUnit: 'euro', smallerUnit: 'cent', factor: 100
} satisfies EuroDenominationPair);
