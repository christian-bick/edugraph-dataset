import type {ExactTriangleSide} from './right-triangle-ratio-problems.ts';

export type FigureTriangleSide = 'adjacent' | 'opposite' | 'hypotenuse';
export type FigureTrigonometricRatio = 'sine' | 'cosine' | 'tangent';

/** A right triangle with its reference angle at the end of the adjacent leg. */
export type MeasurableRightTriangle = Readonly<{
    sides: Readonly<Record<FigureTriangleSide, ExactTriangleSide>>;
    angleDegrees: number;
}>;

export type FigureLengthGoal = Readonly<{
    kind: 'length'; side: FigureTriangleSide; exact: ExactTriangleSide; toolValue: number;
}>;

export type FigureAngleGoal = Readonly<{kind: 'angle'; degrees: number; toolValue: number}>;

/** Given geometry, the mathematical task and its independent tool reading. */
export type FigureMeasurementSceneProblem = Readonly<{
    kind: 'figure-measurement-scene';
    triangle: MeasurableRightTriangle;
    lengthUnit: 'cm';
}> & (
    | Readonly<{method: 'pythagorean'; goal: FigureLengthGoal}>
    | Readonly<{method: 'similarity'; image: MeasurableRightTriangle; scale: number; goal: FigureLengthGoal | FigureAngleGoal}>
    | Readonly<{method: 'trigonometry'; ratio: FigureTrigonometricRatio; goal: FigureLengthGoal | FigureAngleGoal}>
);
