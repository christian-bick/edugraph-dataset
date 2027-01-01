import {designDirection, type DesignSegment, type GeometricDesignRelationProblem, crossProductTerms} from '../geometric-design-relations.ts';
import {isRecord} from './values.ts';

function bounded(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

function pair(value: unknown, min: number, max: number): value is readonly [number, number] {
    return Array.isArray(value) && value.length === 2 && Array.from(value).every(number => bounded(number, min, max));
}

function segment(value: unknown): value is DesignSegment {
    return Array.isArray(value) && value.length === 2 && pair(value[0], -9, 9) && pair(value[1], -9, 9) &&
        (value[0][0] !== value[1][0] || value[0][1] !== value[1][1]);
}

export function isGeometricDesignRelationProblem(value: unknown): value is GeometricDesignRelationProblem {
    if (!isRecord(value) || value.kind !== 'geometric-design-relations') return false;
    switch (value.task) {
        case 'mirror': return segment(value.left) && segment(value.right) &&
            value.left.every(([x]) => x < 0) && value.right.every(([x]) => x > 0);
        case 'fit': return pair(value.opening, 2, 9) && pair(value.part, 2, 9);
        case 'scale': return pair(value.room, 2, 8) && pair(value.plan, 2, 33) && bounded(value.centimetersPerMeter, 2, 4);
        case 'parallel': case 'perpendicular': {
            if (!segment(value.reference) || !segment(value.proposed)) return false;
            const direction = designDirection(value.reference);
            const offset = designDirection([value.reference[0], value.proposed[0]]);
            const [a, b] = crossProductTerms(direction, offset);
            const [c, d] = crossProductTerms(direction, designDirection(value.proposed));
            return a !== b || c !== d;
        }
        default: return false;
    }
}
