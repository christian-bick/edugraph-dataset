import type {PlaneCoordinatePair, PlaneMotion} from '../../types/geometry-problems.ts';

export function transformPoint([x, y]: PlaneCoordinatePair, motion: PlaneMotion): PlaneCoordinatePair {
    switch (motion.kind) {
        case 'dilation':
            return [motion.scale * x, motion.scale * y];
        case 'translation':
            return [x + motion.offset[0], y + motion.offset[1]];
        case 'reflection':
            switch (motion.axis) {
                case 'x':
                    return [x, -y];
                case 'y':
                    return [-x, y];
                case 'y=x':
                    return [y, x];
                case 'y=-x':
                    return [-y, -x];
            }
        case 'rotation':
            if (motion.quarterTurns === 1) return [-y, x];
            if (motion.quarterTurns === 2) return [-x, -y];
            return [y, -x];
    }
}
