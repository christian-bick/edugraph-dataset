import type {PlaneCoordinatePair} from './geometry-problems.ts';
import {isRecord} from './problem-guards/values.ts';

export type PlaneLinePositionProof =
    | Readonly<{kind: 'parallel'; pair: 'corresponding' | 'alternate' | 'same-side'; acute: 30 | 45 | 60;
        height: 2 | 3; lean: 1 | -1}>
    | Readonly<{kind: 'perpendicular'; tilt: -30 | -15 | 15 | 30}>;

export function isPlaneLinePositionProof(value: unknown): value is PlaneLinePositionProof {
    if (!isRecord(value)) return false;
    if (value.kind === 'parallel') {
        return (value.pair === 'corresponding' || value.pair === 'alternate' || value.pair === 'same-side') &&
            (value.acute === 30 || value.acute === 45 || value.acute === 60) &&
            (value.height === 2 || value.height === 3) && (value.lean === 1 || value.lean === -1);
    }
    return value.kind === 'perpendicular' && (value.tilt === -30 || value.tilt === -15 || value.tilt === 15 || value.tilt === 30);
}

export function linePositionWitness(proof: PlaneLinePositionProof): readonly [PlaneCoordinatePair, PlaneCoordinatePair, PlaneCoordinatePair] {
    if (proof.kind === 'parallel') {
        const run = proof.lean * proof.height / Math.tan(proof.acute * Math.PI / 180);
        return [[-run, -proof.height], [run, proof.height], [run, -proof.height]];
    }
    const radians = proof.tilt * Math.PI / 180;
    const x = 5 * Math.cos(radians), y = 5 * Math.sin(radians);
    return [[0, 0], [x, y], [-y, x]];
}
