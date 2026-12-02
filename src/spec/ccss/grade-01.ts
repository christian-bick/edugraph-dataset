import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
import { Area, Scope, Ability } from 'edugraph-ts';
import { BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence } from '../../types/ml-engine.ts';

// ==========================================
// 1. Operations and Algebraic Thinking (1.OA)
// ==========================================

// --- 1.OA.A.1: Addition and subtraction word problems within 20 ---
const wordProblemsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.SingleStep,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller20,
        Ability.TextualReception
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction]
    ])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

// --- 1.OA.A.2: Word problems with three addends (sum <= 20) ---
const threeAddendsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition,
        Scope.ThreeOperands,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller20,
        Ability.TextualReception
    ])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

// --- 1.OA.B.3: Apply properties of operations (commutative/associative) ---
// Completion practices the required application; explaining how and why the change
// preserves the total is a supporting refinement of this competency.
const propertiesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Addition,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller20
    ])
    .applyLabelVariants([
        [Area.CommutativeLaw],
        [Area.AssociativeLaw]
    ])
    .applyLabelVariants([
        [Ability.ProcedureExecution],
        [Ability.ProcedureUnderstanding]
    ])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

const arithmeticStrategyConstraints = [
    Scope.TwoOperands,
    Scope.ArabicNumerals,
    Scope.Base10,
    Scope.NumbersWithoutNegatives,
    Scope.NumbersWithoutZero
];

// --- 1.OA.B.4: Understand subtraction as an unknown-addend problem ---
const unknownAddendStrategyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SubtractionThinkAddition,
        ...arithmeticStrategyConstraints,
        Scope.NumbersSmaller20,
        Ability.ProcedureUnderstanding
    ]);

// --- 1.OA.C.5: Relate counting to addition and subtraction ---
const relateCountingStrategyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        ...arithmeticStrategyConstraints,
        Ability.ConceptDerivation
    ])
    .applyLabelVariants([
        [Area.AdditionCountingOn],
        [Area.SubtractionCountingBack]
    ])
    .addLabels([Scope.NumbersSmaller20])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

// --- 1.OA.C.6: Add and subtract within 20, fluency within 10 ---
const fluencyBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.TwoOperands,
        Scope.IntegerNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction]
    ])
    .addLabels([Scope.NumbersSmaller20])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

const subtractionMakeTenBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SubtractionMakeTen,
        ...arithmeticStrategyConstraints,
        Scope.NumbersSmaller20,
        Ability.ProcedureUnderstanding
    ]);

const additionCountingOnBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AdditionCountingOn,
        ...arithmeticStrategyConstraints,
        Ability.ProcedureUnderstanding
    ])
    .addLabels([Scope.NumbersSmaller20])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

const additionMakeTenBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AdditionMakeTen,
        ...arithmeticStrategyConstraints,
        Scope.NumbersSmaller20,
        Ability.ProcedureUnderstanding
    ]);

const subtractionThinkAdditionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SubtractionThinkAddition,
        ...arithmeticStrategyConstraints,
        Scope.NumbersSmaller20,
        Ability.ProcedureUnderstanding
    ]);

const additionNearDoublesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.AdditionNearDoubles,
        ...arithmeticStrategyConstraints,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants([
        [Scope.NumbersSmaller5],
        [Scope.NumbersSmaller10],
        [Scope.NumbersSmaller20]
    ]);

// --- 1.OA.D.7: Meaning of the equal sign, judge equations as true or false ---
const equalSignBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Equation,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller20,
        Ability.CorrectnessEvaluation
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction]
    ])
    .applyUpperRangeVariants({bands: [5, 10, 20]});

// --- 1.OA.D.8: Determine the unknown whole number in an equation ---
const unknownNumberBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.ExpressionOnOneSide,
        Scope.TwoOperands,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller20,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction]
    ])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

const unknownOperandBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Scope.ExpressionOnOneSide,
        Scope.TwoOperands,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller20,
        Ability.ProcedureInversion
    ])
    .applyLabelVariants([
        [Area.Addition],
        [Area.Subtraction]
    ])
    .applyUpperRangeVariants({ bands: [5, 10, 20] });

// ==========================================
// 2. Number and Operations in Base Ten (1.NBT)
// ==========================================

// --- 1.NBT.A.1: Count to 120 from any starting number below 120 ---
const countTo120Builder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumerationWithIntegers,
        Scope.StepsOf1,
        Scope.After,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller120,
        Ability.ProcedureExecution
    ])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120]});

// --- 1.NBT.A.1: Read numerals through 120 ---
const readNumeralsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.DigitNotation,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller120,
        Ability.TextualReception
    ])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120]});

// --- 1.NBT.A.1: Write numerals through 120 ---
const writeNumeralsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.DigitNotation,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller120,
        Ability.VisualArticulation
    ])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120]});

// --- 1.NBT.A.1: Represent a number of objects with a written numeral ---
const representCountsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumerationWithIntegers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.PhysicalNumbers,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller120,
        Ability.Formalization
    ])
    .applyUpperRangeVariants({bands: [5, 10, 20, 100, 120]});

// --- 1.NBT.B.2a: 10 as a bundle of ten ones ---
const tenBundleBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PlaceValue,
        Scope.MultiplesOf10,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller10,
        Scope.PhysicalNumbers,
        Ability.ProcedureUnderstanding
    ]);

// --- 1.NBT.B.2b: Teen numbers ---
// Grade 1 frames teen numbers explicitly as place value ("a ten and some ones",
// CCSS cluster 1.NBT.B "Understand place value"), whereas K.NBT.A.1 treats the
// same 10+n decomposition as "foundations for place value". Area.PlaceValue
// carries that distinction and keeps the two teen definitions distinguishable.
const teenNumbersBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Sum,
        Area.PlaceValue,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller20,
        Scope.PhysicalNumbers,
        Ability.ProcedureExecution
    ]);

// --- 1.NBT.B.2c: Multiples of 10 as a number of tens ---
const multiplesOfTenBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PlaceValue,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.MultiplesOf10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersSmaller100,
        Scope.PhysicalNumbers,
        Ability.ProcedureUnderstanding
    ])
    .applyUpperRangeVariants({bands: [10, 20, 100]});

// --- 1.NBT.B.3: Compare two two-digit numbers by tens and ones ---
// Inclusive ontology bounds describe canonical bands; the comparison producer's local
// mathematical profiles retain the source's exact 10..99 two-digit domain.
const placeValueComparisonBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.PlaceValue,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants([
        [Area.NumericInequality, Scope.Less, Scope.NumbersLarger10, Scope.NumbersSmaller20],
        [Area.NumericEquality, Scope.Equal, Scope.NumbersLarger10, Scope.NumbersSmaller20],
        [Area.NumericInequality, Scope.Greater, Scope.NumbersLarger10, Scope.NumbersSmaller20],
        [Area.NumericInequality, Scope.Less, Scope.NumbersLarger10, Scope.NumbersSmaller100],
        [Area.NumericInequality, Scope.Greater, Scope.NumbersLarger10, Scope.NumbersSmaller100],
        [Area.NumericInequality, Scope.Less, Scope.NumbersLarger20, Scope.NumbersSmaller100],
        [Area.NumericEquality, Scope.Equal, Scope.NumbersLarger20, Scope.NumbersSmaller100],
        [Area.NumericInequality, Scope.Greater, Scope.NumbersLarger20, Scope.NumbersSmaller100]
    ]);

const addAdditionOperandVariants = (builder: DatasetPermutationBuilder): DatasetPermutationBuilder => builder
    .applyLabelVariants([
        [Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand],
        [Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand, Area.IntegerRegrouping],
        [Scope.MultiplesOf10, Scope.TwoDigitLargestOperand]
    ]);

const createPlaceValueAdditionBuilder = (presentationLabels: string[]): DatasetPermutationBuilder =>
    addAdditionOperandVariants(new DatasetPermutationBuilder()
        .addLabels([
            Area.AdditionPlaceValuePartitioning,
            Scope.TwoOperands,
            Scope.NumbersSmaller100,
            Ability.ProcedureUnderstanding,
            ...presentationLabels
        ])).applyUpperRangeVariants({bands: [20, 100]});

// --- 1.NBT.C.4: Add within 100 using place-value models and explanations ---
const concretePlaceValueAdditionBuilder = createPlaceValueAdditionBuilder([Scope.PhysicalNumbers]);
const modelToWrittenAdditionBuilder = createPlaceValueAdditionBuilder([
    Scope.PhysicalNumbers,
    Ability.Formalization
]);
const explainPlaceValueAdditionBuilder = createPlaceValueAdditionBuilder([Ability.TextualArticulation]);

// --- 1.NBT.C.5: Mentally find 10 more or 10 less ---
const tenMoreLessBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumerationWithIntegers,
        Area.PlaceValue,
        Scope.Base10,
        Scope.StepsOf10,
        Scope.TwoDigitLargestOperand,
        Scope.NumbersWithoutZero,
        Scope.NumbersSmaller100,
        Ability.ProcedureUnderstanding
    ])
    .applyLabelVariants([
        [Area.Increment],
        [Area.Decrement]
    ]);

const createPlaceValueSubtractionBuilder = (presentationLabels: string[]): DatasetPermutationBuilder =>
    new DatasetPermutationBuilder()
        .addLabels([
            // 1.NBT.C.6 asks for a place-value strategy with whole tens, without
            // requiring decomposition into parts and coordination of partial differences.
            Area.Subtraction,
            Area.PlaceValue,
            Scope.TwoOperands,
            Scope.MultiplesOf10,
            Scope.NumbersWithoutNegatives,
            Ability.ProcedureUnderstanding,
            ...presentationLabels
        ])
        .applyLabelVariants([
            [Scope.NumbersWithoutZero, Scope.NumbersSmaller20],
            [Scope.NumbersWithoutZero, Scope.NumbersSmaller100],
            [Scope.NumbersWithZero, Scope.NumbersSmaller10],
            [Scope.NumbersWithZero, Scope.NumbersSmaller20],
            [Scope.NumbersWithZero, Scope.NumbersSmaller100]
        ]);

// --- 1.NBT.C.6: Subtract multiples of 10 using place-value models and explanations ---
const concretePlaceValueSubtractionBuilder = createPlaceValueSubtractionBuilder([Scope.PhysicalNumbers]);
const modelToWrittenSubtractionBuilder = createPlaceValueSubtractionBuilder([
    Scope.PhysicalNumbers,
    Ability.Formalization
]);
const explainPlaceValueSubtractionBuilder = createPlaceValueSubtractionBuilder([Ability.TextualArticulation]);

// ==========================================
// 3. Measurement and Data (1.MD)
// ==========================================

// --- 1.MD.A.1: Directly order three objects by length ---
const directLengthComparisonBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength,
        Scope.DirectRelation,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Scope.AscendingOrder],
        [Scope.DescendingOrder]
    ]);

// --- 1.MD.A.1: Compare two lengths through a third object ---
const mediatedLengthComparisonBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength,
        Scope.MediatedRelation,
        Ability.LogicalInference
    ]);

// --- 1.MD.A.2: Express length as a whole number of iterated units ---
const measureLengthBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringLength,
        Scope.IntegerNumbers
    ])
    .applyLabelVariants([
        [Ability.ProcedureExecution],
        [Ability.VisualArticulation]
    ])
    .applyLabelVariants([
        [Scope.NumbersSmaller5],
        [Scope.NumbersSmaller10],
        [Scope.NumbersSmaller20]
    ]);

// --- 1.MD.B.3: Tell and write time in hours ---
const hourTimeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringTime,
        Scope.AnalogClock,
        Scope.HourIntervals
    ])
    .applyLabelVariants([
        [Ability.VisualReception, Ability.Interpretation, Ability.Formalization],
        [Ability.VisualArticulation]
    ]);

// --- 1.MD.B.3: Tell and write time in half-hours ---
const halfHourTimeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringTime,
        Scope.AnalogClock,
        Scope.HalfHourIntervals
    ])
    .applyLabelVariants([
        [Ability.VisualReception, Ability.Interpretation, Ability.Formalization],
        [Ability.VisualArticulation]
    ]);

// --- 1.MD.B.3: Construct a digital display from textual time ---
const digitalTimeConstructionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringTime,
        Scope.DigitalClock,
        Ability.TextualReception,
        Ability.Formalization,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Scope.HourIntervals],
        [Scope.HalfHourIntervals]
    ]);

const digitalTimeReadingBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.MeasuringTime,
        Scope.DigitalClock,
        Ability.VisualReception,
        Ability.Interpretation,
        Ability.Formalization
    ])
    .applyLabelVariants([
        [Scope.HourIntervals],
        [Scope.HalfHourIntervals]
    ]);

// --- 1.MD.C.4: Organize and represent data in three categories ---
const organizeCategoricalDataBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution,
        Area.ObjectSorting,
        Scope.IntegerNumbers,
        Ability.ConceptClassification,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Scope.PictureGraph],
        [Scope.BarGraph, Scope.StepsOf1]
    ]);

// --- 1.MD.C.4: Read the count in one category ---
const readCategoryCountBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution,
        Scope.IntegerNumbers,
        Ability.Interpretation
    ])
    .applyLabelVariants([
        [Scope.PictureGraph],
        [Scope.BarGraph, Scope.StepsOf1]
    ]);

// --- 1.MD.C.4: Find the total across three categories ---
const categoricalDataTotalBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution,
        Area.Addition,
        Scope.IntegerNumbers,
        Scope.ThreeOperands,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([
        [Scope.PictureGraph],
        [Scope.BarGraph, Scope.StepsOf1]
    ]);

// --- 1.MD.C.4: Compare two categories in an unscaled bar graph ---
const categoricalDataComparisonBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FrequencyDistribution,
        Area.Subtraction,
        Scope.IntegerNumbers,
        Scope.BarGraph,
        Scope.StepsOf1,
        Scope.SingleStep,
        Ability.ProcedureExecution
    ]);

// ==========================================
// 4. Geometry (1.G)
// ==========================================

// --- 1.G.A.1: Distinguish defining from non-defining attributes ---
const classifyShapeAttributesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification,
        Scope.ShapeAttributes,
        Ability.ConceptClassification
    ]);

// --- 1.G.A.1: Build shapes possessing defining attributes ---
const buildShapesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification,
        Scope.ShapeAttributes,
        Ability.ConceptSpecification,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.Triangle],
        [Area.Square],
        [Area.Rectangle],
        [Area.Hexagon]
    ]);

const drawShapesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeClassification,
        Scope.ShapeAttributes,
        Ability.ConceptSpecification,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([
        [Area.Circle, Area.CircularShapeDrawing],
        [Area.Square, Area.LinearShapeDrawing],
        [Area.Triangle, Area.LinearShapeDrawing]
    ]);

// --- 1.G.A.2: Compose shapes in one level ---
const singleLevelCompositionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeSynthesis,
        Scope.SingleLevelComposition,
        Ability.SpatialGeneration
    ])
    .applyLabelVariants([
        [Area.Rectangle],
        [Area.Square],
        [Area.Triangle],
        [Area.Trapezoid],
        [Area.HalfCircle],
        [Area.QuarterCircle],
        [Area.Cube],
        [Area.RectangularPrism],
        [Area.Cone],
        [Area.Cylinder]
    ]);

// --- 1.G.A.2: Compose a new shape from an intermediate composite ---
const multiLevelCompositionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeSynthesis,
        Scope.MultiLevelComposition,
        Ability.SpatialGeneration
    ])
    .applyLabelVariants([
        [Area.Rectangle],
        [Area.Square],
        [Area.Triangle],
        [Area.Trapezoid],
        [Area.HalfCircle],
        [Area.QuarterCircle],
        [Area.Cube],
        [Area.RectangularPrism],
        [Area.Cone],
        [Area.Cylinder]
    ]);

// --- 1.G.A.3: Partition circles and rectangles into equal shares ---
const partitionEqualSharesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeDecomposition,
        Scope.EqualShares,
        Scope.UnitFractions,
        Ability.VisualArticulation
    ])
    .applyLabelVariants([[Area.Circle], [Area.Rectangle]])
    .applyLabelVariants([[Scope.HalfFractions], [Scope.QuarterFractions]]);

// --- 1.G.A.3: Name individual shares as halves, fourths, or quarters ---
const nameUnitSharesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.NumberNameNotation,
        Scope.EqualShares,
        Scope.UnitFractions,
        Ability.ActiveVocabulary
    ])
    .applyLabelVariants([[Area.Circle], [Area.Rectangle]])
    .applyLabelVariants([[Scope.HalfFractions], [Scope.QuarterFractions]]);

// --- 1.G.A.3: Describe a whole as all of its equal shares ---
// Relate equal shares to their whole without claiming creation of a new concept.
const composeWholeFromSharesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.ShapeSynthesis,
        Scope.EqualShares,
        Scope.UnitFractions,
        Ability.ConceptualThinking
    ])
    .applyLabelVariants([[Area.Circle], [Area.Rectangle]])
    .applyLabelVariants([[Scope.HalfFractions], [Scope.QuarterFractions]]);

// --- 1.G.A.3: Infer that more equal shares produce smaller shares ---
const compareUnitShareSizesBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.FractionCommonNumeratorComparison,
        Scope.EqualShares,
        Scope.UnitFractions,
        Scope.HalfFractions,
        Scope.QuarterFractions,
        Scope.Less,
        Ability.ConceptDerivation
    ])
    .applyLabelVariants([
        [Area.Circle],
        [Area.Rectangle]
    ]);

// Standard exports following universal convention.
export const spec: CompetencyTarget[] = [
    // 1.OA - Operations and Algebraic Thinking
    ...toTargets('1.OA.A.1-word-problems', wordProblemsBuilder),
    ...toTargets('1.OA.A.2-three-addend-word-problems', threeAddendsBuilder),
    ...toTargets('1.OA.B.3-properties', propertiesBuilder),
    ...toTargets('1.OA.B.4-unknown-addend-strategy', unknownAddendStrategyBuilder),
    ...toTargets('1.OA.C.5-counting-operation-relationship', relateCountingStrategyBuilder),
    ...toTargets('1.OA.C.6-fluency', fluencyBuilder),
    ...toTargets('1.OA.C.6-addition-counting-on', additionCountingOnBuilder),
    ...toTargets('1.OA.C.6-addition-make-ten', additionMakeTenBuilder),
    ...toTargets('1.OA.C.6-subtraction-make-ten', subtractionMakeTenBuilder),
    ...toTargets('1.OA.C.6-subtraction-think-addition', subtractionThinkAdditionBuilder),
    ...toTargets('1.OA.C.6-addition-near-doubles', additionNearDoublesBuilder),
    ...toTargets('1.OA.D.7-equal-sign', equalSignBuilder),
    ...toTargets('1.OA.D.8-unknown-number', unknownNumberBuilder),
    ...toTargets('1.OA.D.8-unknown-operand', unknownOperandBuilder),
    // 1.NBT - Number and Operations in Base Ten
    ...toTargets('1.NBT.A.1-count-to-120', countTo120Builder),
    ...toTargets('1.NBT.A.1-read-numerals', readNumeralsBuilder),
    ...toTargets('1.NBT.A.1-write-numerals', writeNumeralsBuilder),
    ...toTargets('1.NBT.A.1-represent-counts', representCountsBuilder),
    ...toTargets('1.NBT.B.2a-ten-bundle', tenBundleBuilder),
    ...toTargets('1.NBT.B.2b-teen-numbers', teenNumbersBuilder),
    ...toTargets('1.NBT.B.2c-multiples-of-ten', multiplesOfTenBuilder),
    ...toTargets('1.NBT.B.3-place-value-comparison', placeValueComparisonBuilder),
    ...toTargets('1.NBT.C.4-concrete-place-value-addition', concretePlaceValueAdditionBuilder),
    ...toTargets('1.NBT.C.4-model-to-written-method', modelToWrittenAdditionBuilder),
    ...toTargets('1.NBT.C.4-explain-place-value-addition', explainPlaceValueAdditionBuilder),
    ...toTargets('1.NBT.C.5-ten-more-less', tenMoreLessBuilder),
    ...toTargets('1.NBT.C.6-concrete-place-value-subtraction', concretePlaceValueSubtractionBuilder),
    ...toTargets('1.NBT.C.6-model-to-written-method', modelToWrittenSubtractionBuilder),
    ...toTargets('1.NBT.C.6-explain-place-value-subtraction', explainPlaceValueSubtractionBuilder),
    // 1.MD - Measurement and Data
    ...toTargets('1.MD.A.1-direct-length-order', directLengthComparisonBuilder),
    ...toTargets('1.MD.A.1-mediated-length-comparison', mediatedLengthComparisonBuilder),
    ...toTargets('1.MD.A.2-measure-length', measureLengthBuilder),
    ...toTargets('1.MD.B.3-time', hourTimeBuilder),
    ...toTargets('1.MD.B.3-half-hour-time', halfHourTimeBuilder),
    ...toTargets('1.MD.B.3-digital-construction', digitalTimeConstructionBuilder),
    ...toTargets('1.MD.B.3-read-digital-time', digitalTimeReadingBuilder),
    ...toTargets('1.MD.C.4-organize-represent-data', organizeCategoricalDataBuilder),
    ...toTargets('1.MD.C.4-read-category-count', readCategoryCountBuilder),
    ...toTargets('1.MD.C.4-find-total', categoricalDataTotalBuilder),
    ...toTargets('1.MD.C.4-bar-comparison', categoricalDataComparisonBuilder),
    // 1.G - Geometry
    ...toTargets('1.G.A.1-classify-shape-attributes', classifyShapeAttributesBuilder),
    ...toTargets('1.G.A.1-build-from-defining-attributes', buildShapesBuilder),
    ...toTargets('1.G.A.1-draw-from-defining-attributes', drawShapesBuilder),
    ...toTargets('1.G.A.2-single-level-composition', singleLevelCompositionBuilder),
    ...toTargets('1.G.A.2-multi-level-composition', multiLevelCompositionBuilder),
    ...toTargets('1.G.A.3-partition-equal-shares', partitionEqualSharesBuilder),
    ...toTargets('1.G.A.3-name-unit-shares', nameUnitSharesBuilder),
    ...toTargets('1.G.A.3-compose-whole-from-shares', composeWholeFromSharesBuilder),
    ...toTargets('1.G.A.3-compare-unit-share-sizes', compareUnitShareSizesBuilder)
];

export const implementationTodos: ImplementationTodo[] = [];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [{
    targets: ['1.OA.C.6-subtraction-make-ten', '2.OA.B.2-subtraction-make-ten'],
    reason: 'Both authored competencies require the complete within-20 make-ten subtraction strategy: decompose the subtrahend, reach ten, and subtract the remainder. Other strategies and the parent standards\' fluency requirements are separate.'
}, {
    targets: ['1.OA.B.4-unknown-addend-strategy', '1.OA.C.6-subtraction-think-addition'],
    reason: 'Both authored competencies require the complete observable strategy: rewrite subtraction as a missing-addend equation and determine that addend within 20. Other subtraction strategies are separate competencies.'
}];
