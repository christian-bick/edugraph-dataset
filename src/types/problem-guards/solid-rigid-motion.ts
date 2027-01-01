import type {MarkedMotionSolid, SolidMotionBox, SolidMotionPoint, SolidRigidMotion, SolidRigidMotionProblem} from '../solid-rigid-motion.ts';

function add([x, y, z]: SolidMotionPoint, [u, v, w]: SolidMotionPoint): SolidMotionPoint {
    return [x + u, y + v, z + w];
}

function same([x, y, z]: SolidMotionPoint, [u, v, w]: SolidMotionPoint): boolean {
    return x === u && y === v && z === w;
}

export function moveSolidPoint([x, y, z]: SolidMotionPoint, motion: SolidRigidMotion): SolidMotionPoint {
    switch (motion.kind) {
        case 'rotation': {
            const [u, v] = motion.axisThrough;
            return [u - motion.quarterTurn * (y - v), v + motion.quarterTurn * (x - u), z];
        }
        case 'reflection':
            return motion.axis === 'x' ? [2 * motion.coordinate - x, y, z] : [x, 2 * motion.coordinate - y, z];
        case 'translation':
            return add([x, y, z], motion.displacement);
    }
}

export function moveMarkedSolid({box, arrow}: MarkedMotionSolid, motion: SolidRigidMotion): MarkedMotionSolid {
    // All supported maps permute signed coordinate axes, so the two opposite corners determine the image bounds.
    const [x0, y0, z0] = moveSolidPoint(box.origin, motion);
    const [x1, y1, z1] = moveSolidPoint(add(box.origin, box.lengths), motion);
    return {
        box: {origin: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)],
            lengths: [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)]},
        arrow: {tail: moveSolidPoint(arrow.tail, motion), tip: moveSolidPoint(arrow.tip, motion)}
    };
}

function bounded(value: unknown, min = -15, max = 15): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function point(value: unknown): value is SolidMotionPoint {
    return Array.isArray(value) && value.length === 3 && value.every(component => bounded(component));
}

function isBox(value: SolidMotionBox | undefined): value is SolidMotionBox {
    return !!value && point(value.origin) && point(value.lengths) &&
        value.lengths.every(length => bounded(length, 2, 5)) && point(add(value.origin, value.lengths)) && value.origin[2] >= 0;
}

function onTop(box: SolidMotionBox, [x, y, z]: SolidMotionPoint): boolean {
    const [left, near, bottom] = box.origin;
    const [right, far, top] = add(box.origin, box.lengths);
    return x >= left && x <= right && y >= near && y <= far && z === top && z > bottom;
}

function markedSolid(value: MarkedMotionSolid | undefined): value is MarkedMotionSolid {
    if (!value || !isBox(value.box) || !value.arrow || !point(value.arrow.tail) || !point(value.arrow.tip)) return false;
    const {box, arrow: {tail, tip}} = value;
    const xStep = Math.abs(tail[0] - tip[0]), yStep = Math.abs(tail[1] - tip[1]);
    return onTop(box, tail) && onTop(box, tip) && ((xStep === 2 && yStep === 0) || (xStep === 0 && yStep === 2));
}

function supported(motion: SolidRigidMotion | undefined): motion is SolidRigidMotion {
    switch (motion?.kind) {
        case 'rotation':
            return Array.isArray(motion.axisThrough) && motion.axisThrough.length === 2 &&
                motion.axisThrough.every(component => bounded(component, -5, 5)) &&
                (motion.quarterTurn === 1 || motion.quarterTurn === -1);
        case 'reflection':
            return (motion.axis === 'x' || motion.axis === 'y') && bounded(motion.coordinate, -5, 5);
        case 'translation':
            return point(motion.displacement) && motion.displacement.some(component => component !== 0);
        default:
            return false;
    }
}

export function isSolidRigidMotionProblem(value: unknown): value is SolidRigidMotionProblem {
    if (!value || typeof value !== 'object') return false;
    const data = value as SolidRigidMotionProblem;
    if (data.kind !== 'solid-rigid-motion' || !markedSolid(data.original) || !supported(data.motion) || !markedSolid(data.image)) {
        return false;
    }
    const required = moveMarkedSolid(data.original, data.motion);
    return same(required.box.origin, data.image.box.origin) && same(required.box.lengths, data.image.box.lengths) &&
        same(required.arrow.tail, data.image.arrow.tail) && same(required.arrow.tip, data.image.arrow.tip) &&
        !same(data.original.arrow.tail, data.image.arrow.tail);
}
