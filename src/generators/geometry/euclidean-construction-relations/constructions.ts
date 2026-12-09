import type {
    ConstructionKind,
    ConstructionMark,
    ConstructionStep,
    EuclideanConstructionProblem
} from '../../../types/euclidean-construction-problems.ts';
import {type Frame, pt, stroke, circle, cross, foldPoints, foldLines, foldThrough} from './construction-steps.ts';
import {inscribePolygon} from './inscribed-polygons.ts';
import {triangleCircle, exteriorTangent} from './circle-constructions.ts';

function copySegment(fold: boolean, d: number): Frame {
    const givenStrokes = [stroke('segment', 'AB', 'A', 'B'), stroke('ray', 'OT', 'O', 'T')];
    // The target ray points along (4/5, -3/5). The first reflection sends AB
    // to OY; the internal bisector of YOT points along (1, 0) + (4/5, -3/5).
    const target = (distance: number) => fold ? pt(4 * distance / 5, -2 - 3 * distance / 5) : pt(distance, -2);
    const copy: ConstructionMark = {kind: 'equal-length', segments: fold
        ? [['A', 'B'], ['O', 'Y'], ['O', 'X']]
        : [['A', 'B'], ['O', 'X']]};
    return {
        points: {
            A: pt(0, 2), B: pt(d, 2), O: pt(0, -2), T: target(d + 2), X: target(d), U: pt(-1, 0), V: pt(d + 2, 0),
            ...(fold ? {Y: pt(d, -2), J: pt(9 * d / 10, -2 - 3 * d / 10)} : {})
        },
        givenPoints: ['A', 'B', 'O', 'T'],
        givenStrokes,
        steps: fold
            ? [
                  foldPoints('k', ['U', 'V'], 'A', 'O', [['B', 'Y']]),
                  foldThrough('OY', 'O', 'Y'),
                  {...foldLines('h', ['O', 'J'], 'OY', 'OT', 'O'), images: [['Y', 'X']]}
              ]
            : [circle('c₁', 'O', 'A', 'B'), cross('c₁', 'OT', ['X'])],
        resultStrokes: [stroke('segment', 'OX', 'O', 'X')],
        resultPoints: ['X'],
        marks: [copy]
    };
}

function copyAngle(fold: boolean, d: number, [c, s]: readonly [number, number]): Frame {
    const points = {
        O: pt(0, 2),
        A: pt(d, 2),
        B: pt(c * d, 2 + s * d),
        P: pt(0, -2),
        T: pt(d + 1.5, -2),
        Q: pt(d, -2),
        R: pt(c * d, -2 - s * d),
        U: pt(-1, 0),
        V: pt(d + 2, 0)
    };
    return {
        points,
        givenPoints: ['O', 'A', 'B', 'P', 'T'],
        givenStrokes: [stroke('ray', 'OA', 'O', 'A'), stroke('ray', 'OB', 'O', 'B'), stroke('ray', 'PT', 'P', 'T')],
        steps: fold
            ? [
                  foldPoints('k', ['U', 'V'], 'O', 'P', [
                      ['A', 'Q'],
                      ['B', 'R']
                  ])
              ]
            : [
                  circle('c₁', 'O', 'O', 'A'),
                  cross('c₁', 'OB', ['B']),
                  circle('c₂', 'P', 'O', 'A'),
                  cross('c₂', 'PT', ['Q']),
                  circle('c₃', 'Q', 'A', 'B'),
                  cross('c₂', 'c₃', ['R'], 'below-target-ray')
              ],
        resultStrokes: [stroke('ray', 'PR', 'P', 'R')],
        resultPoints: ['Q', 'R'],
        marks: [
            {
                kind: 'equal-angle',
                angles: [
                    ['A', 'O', 'B'],
                    ['Q', 'P', 'R']
                ]
            }
        ]
    };
}

function bisectSegment(fold: boolean, d: number, bisector: boolean): Frame {
    const points = {A: pt(-d, 0), B: pt(d, 0), M: pt(0, 0), U: pt(0, Math.sqrt(3) * d), V: pt(0, -Math.sqrt(3) * d)};
    const bisectingLine = stroke('line', 'k', 'U', 'V');
    const steps: ConstructionStep[] = fold
        ? [foldPoints('k', ['U', 'V'], 'A', 'B')]
        : [circle('c₁', 'A', 'A', 'B'), circle('c₂', 'B', 'A', 'B'), cross('c₁', 'c₂', ['U', 'V']), bisectingLine];
    steps.push(cross('k', 'AB', ['M']));
    const marks: ConstructionMark[] = [
        {
            kind: 'equal-length',
            segments: [
                ['A', 'M'],
                ['M', 'B']
            ]
        }
    ];
    if (bisector) marks.push({kind: 'right-angle', corner: ['B', 'M', 'U']});
    return {
        points,
        givenPoints: ['A', 'B'],
        givenStrokes: [stroke('segment', 'AB', 'A', 'B')],
        steps,
        resultPoints: ['M'],
        resultStrokes: bisector ? [bisectingLine] : [],
        marks
    };
}

function bisectAngle(fold: boolean, d: number, [c, s]: readonly [number, number]): Frame {
    const points = {O: pt(0, 0), A: pt(d, 0), B: pt(2 * c * d, 2 * s * d), C: pt(c * d, s * d), D: pt((1 + c) * d, s * d)};
    return {
        points,
        givenPoints: ['O', 'A', 'B'],
        givenStrokes: [stroke('ray', 'OA', 'O', 'A'), stroke('ray', 'OB', 'O', 'B')],
        steps: fold
            ? [foldLines('k', ['O', 'D'], 'OA', 'OB', 'O')]
            : [
                  circle('c₁', 'O', 'O', 'A'),
                  cross('c₁', 'OB', ['C']),
                  circle('c₂', 'A', 'O', 'A'),
                  circle('c₃', 'C', 'O', 'A'),
                  cross('c₂', 'c₃', ['D'], 'other-than-O')
              ],
        resultStrokes: [stroke('ray', 'bisector', 'O', 'D')],
        resultPoints: fold ? [] : ['D'],
        marks: [
            {
                kind: 'equal-angle',
                angles: [
                    ['A', 'O', 'D'],
                    ['D', 'O', 'B']
                ]
            }
        ]
    };
}

function perpendicular(fold: boolean, d: number, external: boolean): Frame {
    const foot = external ? 'H' : 'P';
    const points = {
        A: pt(-d, 0),
        B: pt(d + 2, 0),
        C: pt(d, 0),
        P: pt(0, external ? 0.8 * d : 0),
        H: pt(0, 0),
        U: pt(0, Math.sqrt(3) * d),
        V: pt(0, -Math.sqrt(3) * d)
    };
    const line = stroke('line', 'k', 'U', 'V');
    const steps: ConstructionStep[] = fold
        ? [foldLines('k', ['U', 'V'], 'ℓ', 'ℓ', 'P')]
        : [
              circle('c₁', 'P', 'P', 'A'),
              cross('c₁', 'ℓ', ['A', 'C']),
              circle('c₂', 'A', 'A', 'C'),
              circle('c₃', 'C', 'A', 'C'),
              cross('c₂', 'c₃', ['U', 'V']),
              line
          ];
    if (external) steps.push(cross('ℓ', 'k', ['H']));
    return {
        points,
        givenPoints: ['A', 'B', 'P'],
        givenStrokes: [stroke('line', 'ℓ', 'A', 'B')],
        steps,
        resultStrokes: [line],
        resultPoints: external ? ['H'] : [],
        marks: [{kind: 'right-angle', corner: ['B', foot, 'U']}]
    };
}

function parallel(fold: boolean, d: number): Frame {
    const points = {A: pt(0, 0), B: pt(d, 0), P: pt(1, d * 0.8), Q: pt(1 + d, d * 0.8), H: pt(1, 0)};
    const parallelLine = stroke('line', 'm', 'P', 'Q');
    return {
        points,
        givenPoints: ['A', 'B', 'P'],
        givenStrokes: [stroke('line', 'ℓ', 'A', 'B')],
        steps: fold
            ? [foldLines('k', ['H', 'P'], 'ℓ', 'ℓ', 'P'), foldLines('m', ['P', 'Q'], 'k', 'k', 'P')]
            : [
                  circle('c₁', 'P', 'A', 'B'),
                  circle('c₂', 'B', 'A', 'P'),
                  cross('c₁', 'c₂', ['Q'], 'opposite-side-of-BP-from-A')
              ],
        resultStrokes: [parallelLine],
        resultPoints: fold ? [] : ['Q'],
        marks: [
            {
                kind: 'parallel',
                lines: [
                    ['A', 'B'],
                    ['P', 'Q']
                ]
            }
        ]
    };
}

export function construct(
    result: ConstructionKind,
    method: EuclideanConstructionProblem['method'],
    size: number,
    external: boolean,
    rotation: readonly [number, number],
    opening: readonly [number, number]
): EuclideanConstructionProblem {
    const fold = method === 'fold';
    const make = (): Frame => {
        switch (result) {
            case 'copy-segment':
                return copySegment(fold, size);
            case 'copy-angle':
                return copyAngle(fold, size, opening);
            case 'angle-bisector':
                return bisectAngle(fold, size, opening);
            case 'perpendicular':
                return perpendicular(fold, size, external);
            case 'parallel':
                return parallel(fold, size);
            case 'perpendicular-bisector':
                return bisectSegment(fold, size, true);
            case 'segment-midpoint':
                return bisectSegment(fold, size, false);
            case 'incircle':
            case 'circumcircle':
                return triangleCircle(result, size, external, opening);
            case 'exterior-tangent':
                return exteriorTangent(size, opening);
            default:
                return inscribePolygon(result, fold, size);
        }
    };
    const frame = make();
    const [cos, sin] = rotation;
    const points = Object.fromEntries(
        Object.entries(frame.points).map(([id, {x, y}]) => [id, pt(cos * x - sin * y, sin * x + cos * y)])
    );
    return {...frame, points, result, method};
}
