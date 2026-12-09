import type {PlaneVector} from './geometric-vector-pair-problems.ts';

export type PhysicalVectorKind = 'velocity' | 'displacement' | 'force';
export type PhysicalVectorSymbol = 'u' | 'v' | 'w';
/** One nonzero free vector, an ordered representative, and its physical drawing scale. */
export type GeometricVectorQuantityProblem = Readonly<{
    quantity: PhysicalVectorKind;
    symbol: PhysicalVectorSymbol;
    initial: PlaneVector;
    terminal: PlaneVector;
    components: PlaneVector;
    /** Coprime signed components state the heading independently of magnitude. */
    heading: PlaneVector;
    gridMagnitude: number;
    unitsPerSquare: number;
    physicalMagnitude: number;
    scalarReading: number;
}>;

export type VectorModelContext = 'ferry-current' | 'aircraft-wind' | 'two-pulls' | 'hiking-legs';
/** Physical roles determine whether known + contribution = result or result + contribution = known. */
export type AppliedVectorQuantityProblem = Readonly<{
    context: VectorModelContext;
    known: PlaneVector;
    contribution: PlaneVector;
    result: PlaneVector;
    magnitude: number;
}>;
