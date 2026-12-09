import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type FunctionHalfLine = Readonly<{edge: number; side: -1 | 1; closed: boolean}>;

/** The full relation uses distance from h. Fixing one side of h gives the bijection f. */
export type InvertibleFunctionProblem = Readonly<{
    family: 'square' | 'reciprocal-distance';
    h: number;
    k: number;
    a: number;
    domain: FunctionHalfLine;
    image: FunctionHalfLine;
    monotonicity: 'increasing' | 'decreasing';
    pairs: readonly FunctionPoint[];
    preimage: FunctionPoint;
    /** Two distinct inputs to the full rule with the same output. */
    collision: Readonly<{left: number; right: number; output: number}>;
    /** Samples on the displayed part of the continuous branch, in increasing x order. */
    curve: readonly FunctionPoint[];
    /** The candidate returns h + side × multiplier × distance from h. */
    candidate: Readonly<{
        side: -1 | 1;
        multiplier: 1 | 2;
        image: FunctionHalfLine;
        inverse: boolean;
        /** g(f(x)) = h + inputScale × (x-h); f(g(y)) = k + outputScale × (y-k) where defined. */
        inputScale: -1 | 1 | 2;
        outputScale: 0.5 | 1 | 4;
        forwardCompositionDomain: 'full-image' | 'edge-only' | 'empty';
    }>;
}>;
