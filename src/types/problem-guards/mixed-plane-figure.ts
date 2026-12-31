import {buildMixedPlaneFigure, type MixedPlaneFigureProblem} from '../mixed-plane-figure.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const samePoint = (value: unknown, expected: readonly number[]) => isDenseArray(value)
    && value.length === expected.length && value.every((coordinate, index) => coordinate === expected[index]);

/** Validate exact segment lengths, the optional circular boundary, and disjoint area parts. */
export function isMixedPlaneFigure(value: unknown): value is MixedPlaneFigureProblem {
    if (!isRecord(value) || value.kind !== 'mixed-plane-figure' || !isRecord(value.area) || !isRecord(value.perimeter)) return false;
    const {figure, width, height, roofHeight, extensionWidth, extensionHeight, perimeter, area} = value;
    const displayedSegments = perimeter.segments;
    if (!isDenseArray(displayedSegments)) return false;
    if ((figure !== 'step' && figure !== 'roof' && figure !== 'cap' && figure !== 'roof-and-cap')
        || !isSafeInteger(width) || !isSafeInteger(height) || !isSafeInteger(roofHeight) || !isSafeInteger(extensionWidth)
        || width < 2 || width % 2 !== 0 || height < 2 || height % 2 !== 0 || roofHeight < 0 || extensionWidth < 0
        || (figure === 'step' ? extensionWidth === 0 || roofHeight !== 0 : extensionWidth !== 0)
        || (figure === 'roof' || figure === 'roof-and-cap' ? roofHeight === 0 : roofHeight !== 0)) return false;
    const expected = buildMixedPlaneFigure(figure, width, height, roofHeight, extensionWidth);
    const segments = expected.perimeter.segments;
    const arc = expected.perimeter.arc;
    return extensionHeight === expected.extensionHeight && area.base === expected.area.base
        && area.roof === expected.area.roof && area.extension === expected.area.extension
        && area.piCoefficient === expected.area.piCoefficient && perimeter.straightLength === expected.perimeter.straightLength
        && displayedSegments.length === segments.length
        && displayedSegments.every((segment, index) => {
            const target = segments[index]!;
            return isRecord(segment) && segment.length === target.length && samePoint(segment.from, target.from) && samePoint(segment.to, target.to);
        })
        && (arc ? isRecord(perimeter.arc) && perimeter.arc.radius === arc.radius
            && samePoint(perimeter.arc.from, arc.from) && samePoint(perimeter.arc.to, arc.to) : perimeter.arc === undefined);
}
