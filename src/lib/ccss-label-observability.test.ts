import { describe, expect, it } from 'vitest';
import { Ability, Area, Scope } from 'edugraph-ts';
import {
    implementationTodos as kindergartenImplementationTodos,
    spec as kindergarten
} from '../spec/ccss/kindergarten.ts';
import { spec as gradeOne } from '../spec/ccss/grade-01.ts';
import { spec as gradeTwo } from '../spec/ccss/grade-02.ts';
import { spec as gradeThree } from '../spec/ccss/grade-03.ts';
import { spec as gradeFour } from '../spec/ccss/grade-04.ts';
import { spec as gradeFive } from '../spec/ccss/grade-05.ts';

const targets = (spec: typeof kindergarten, idPrefix: string) =>
    spec.filter(target => target.id.startsWith(idPrefix));

const expectAll = (specTargets: typeof kindergarten, labels: string[]) => {
    expect(specTargets.length).toBeGreaterThan(0);
    for (const target of specTargets) {
        expect(target.labels).toEqual(expect.arrayContaining(labels));
    }
};

const expectNone = (specTargets: typeof kindergarten, labels: string[]) => {
    for (const target of specTargets) {
        for (const label of labels) {
            expect(target.labels).not.toContain(label);
        }
    }
};

describe('CCSS observable-label contracts', () => {
    it('distinguishes finding arithmetic values from interpreting or constructing equations', () => {
        const unknownResult = targets(gradeOne, '1.OA.D.8-unknown-number');
        const unknownInputs = [
            ...targets(gradeOne, '1.OA.D.8-unknown-operand'),
            ...targets(gradeThree, '3.OA.A.4-unknown-multiplication-division')
        ];
        const equalityJudgment = targets(gradeOne, '1.OA.D.7-equal-sign');
        const equationConstruction = [
            ...targets(gradeTwo, '2.OA.C.3-even-equal-addends'),
            ...targets(gradeTwo, '2.OA.C.4-number-array-equation')
        ];

        expectAll(unknownResult, [Scope.ExpressionOnOneSide, Ability.ProcedureExecution]);
        expectAll(unknownInputs, [Scope.ExpressionOnOneSide, Ability.ProcedureInversion]);
        expectNone([...unknownResult, ...unknownInputs], [Area.Equation]);
        expectAll(equalityJudgment, [Area.Equation, Ability.CorrectnessEvaluation]);
        expectAll(equationConstruction, [Area.Equation, Ability.Formalization]);
    });

    it('does not turn fraction calculation answers into equation-learning claims', () => {
        const calculations = [
            ...targets(gradeFour, '4.NF.B.3d-fraction-word-problems'),
            ...targets(gradeFour, '4.NF.B.4c-fraction-multiplication-word-problems'),
            ...targets(gradeFour, '4.NF.C.5-add-tenths-hundredths'),
            ...targets(gradeFive, '5.NF.A.2-fraction-word-problems')
        ];
        const relationships = [
            ...targets(gradeFour, '4.NF.B.3b-decompose-fractions'),
            ...targets(gradeFour, '4.NF.B.4a-unit-fraction-multiples'),
            ...targets(gradeFour, '4.NF.B.4b-whole-number-fraction-products')
        ];
        const equationStories = targets(gradeFive, '5.NF.B.6-fraction-product-problems');

        expectAll(calculations, [Ability.ProcedureExecution]);
        expectNone(calculations, [Area.Equation]);
        expectAll(relationships, [Area.Equation]);
        expectAll(equationStories, [Area.Equation, Ability.TextualReception]);
    });

    it('separates physical group comparison from written-numeral comparison', () => {
        const countingGroups = targets(kindergarten, 'K.CC.C.6-compare-groups-by-counting');
        const matchingGroups = targets(kindergarten, 'K.CC.C.6-compare-groups-by-matching');
        const groups = [...countingGroups, ...matchingGroups];
        const numerals = targets(kindergarten, 'K.CC.C.7-compare-numerals');

        expectAll(groups, [Scope.PhysicalNumbers]);
        expectAll(countingGroups, [Area.NumerationWithIntegers, Scope.AdditiveCount]);
        expectNone(countingGroups, [Area.SetComparison]);
        expectAll(matchingGroups, [Area.SetComparison]);
        expectNone(matchingGroups, [Area.NumerationWithIntegers, Scope.AdditiveCount]);
        expectNone(groups, [Area.NumericComparison, Scope.ArabicNumerals, Scope.Base10]);
        expectAll(numerals, [Scope.ArabicNumerals, Scope.Base10]);
        expectNone(numerals, [Area.NumericComparison, Area.SetComparison, Scope.PhysicalNumbers]);

        for (const target of [...groups, ...numerals]) {
            const isEqual = target.labels.includes(Scope.Equal);
            expect(target.labels).toContain(isEqual
                ? Area.NumericEquality
                : Area.NumericInequality);
            expect(target.labels).not.toContain(isEqual
                ? Area.NumericInequality
                : Area.NumericEquality);
        }
    });

    it('describes conservation as a physical representation', () => {
        const conservation = targets(kindergarten, 'K.CC.B.4b-conservation');

        expectAll(conservation, [Area.NumericIdentity, Scope.PhysicalNumbers]);
        expectNone(conservation, [Scope.ArabicNumerals]);
    });

    it('does not claim physical objects for text-only word problems', () => {
        const wordProblems = [
            ...targets(kindergarten, 'K.OA.A.2-word-problems'),
            ...targets(gradeOne, '1.OA.A.1-word-problems')
        ];

        expectAll(wordProblems, [Scope.ArabicNumerals, Ability.TextualReception]);
        expectNone(wordProblems, [Scope.PhysicalNumbers]);
    });

    it('distinguishes composing and decomposing teen quantities', () => {
        const kindergartenCompose = targets(kindergarten, 'K.NBT.A.1-compose-teen-numbers');
        const kindergartenDecompose = targets(kindergarten, 'K.NBT.A.1-decompose-teen-numbers');
        const gradeOneTeenNumbers = targets(gradeOne, '1.NBT.B.2b-teen-numbers');

        expectAll(kindergartenCompose, [Area.UnionOfCollections, Scope.NumbersSmaller20]);
        expectAll(kindergartenDecompose, [Area.PartitionOfCollections, Scope.NumbersSmaller20]);
        expectAll(gradeOneTeenNumbers, [Area.Sum, Scope.NumbersSmaller20]);
        expectNone(
            [...kindergartenCompose, ...kindergartenDecompose, ...gradeOneTeenNumbers],
            [Area.Difference, Scope.NumbersLarger10]
        );
    });

    it('keeps pairwise measurement comparison distinct from object sorting', () => {
        const comparisons = targets(kindergarten, 'K.MD.A.2-compare-attributes');

        expectAll(comparisons, [Ability.VisualReception]);
        expectNone(comparisons, [Area.ObjectSorting]);
        for (const target of comparisons) {
            const measurementAreas = [Area.MeasuringLength, Area.MeasuringWeight]
                .filter(area => target.labels.includes(area));
            expect(measurementAreas).toHaveLength(1);
        }
    });

    it('uses drawing labels rather than coordinate-plane plotting for shape tracing', () => {
        const drawingTargets = targets(
            [...kindergarten, ...kindergartenImplementationTodos],
            'K.G.B.5-draw-shapes'
        );

        expectAll(drawingTargets, [Area.ShapeRotationConservation, Ability.VisualArticulation]);
        expectNone(drawingTargets, [Area.ShapePlotting]);
        for (const target of drawingTargets) {
            const isCircle = target.labels.includes(Area.Circle);
            expect(target.labels).toContain(isCircle
                ? Area.CircularShapeDrawing
                : Area.LinearShapeDrawing);
        }
    });

    it('treats writing Arabic numeral symbols as visual articulation', () => {
        const writingTargets = [
            ...targets(kindergarten, 'K.CC.A.3-write-numerals'),
            ...targets(gradeOne, '1.NBT.A.1-write-numerals')
        ];

        expectAll(writingTargets, [Area.DigitNotation, Scope.ArabicNumerals, Ability.VisualArticulation]);
        expectNone(writingTargets, [Ability.TextualArticulation]);
    });
});
