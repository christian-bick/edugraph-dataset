import type {AlgebraicScalar} from './problems.ts';

/** An exact rational multiple of π, 1 or 1/π. A rational radian angle may have a turn fraction involving 1/π. */
export type ExactCircleQuantity = Readonly<{coefficient: AlgebraicScalar; piPower: -1 | 0 | 1}>;
export type ExactArcAngle = Readonly<{coefficient: AlgebraicScalar; piPower: 0 | 1}>;

/** Two concentric circles meet the same rays. All lengths use the stated unit. */
export type ArcSectorMeasuresProblem = Readonly<{
    unit: 'cm' | 'm';
    radius: AlgebraicScalar;
    imageRadius: AlgebraicScalar;
    dilation: AlgebraicScalar;
    radians: ExactArcAngle;
    arcLength: ExactCircleQuantity;
    imageArcLength: ExactCircleQuantity;
    fractionOfTurn: ExactCircleQuantity;
    diskArea: ExactCircleQuantity;
    sectorArea: ExactCircleQuantity;
}>;
