import type {SignedRational} from './problems.ts';

export type FixedProductQuantityProblem = Readonly<{
    kind: 'fixed-product-quantity';
    originalSpeed: number;
    originalTime: SignedRational;
    newSpeed: number;
    newTime: SignedRational;
    distance: number;
}>;
