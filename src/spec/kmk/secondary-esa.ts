import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    toImplementationTodos, toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence
} from '../../types/ml-engine.ts';
import * as shared from './_builders.ts';
import * as packages from './_packages.ts';

// Erster Schulabschluss (2022). The following tasks differ in scope from their MSA counterparts.

// 2.5 — Volume and surface area
const solidVolume = new DatasetPermutationBuilder()
    .addLabels([Area.Equation, Area.VolumeCalculation, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.Pyramid], [Area.Cylinder, Area.Pi]])
    .applyLabelVariants(shared.withOrWithoutContext);
const addedSolids = [[Area.Pyramid], [Area.RightCircularCylinder, Area.Pi]];
const mixedVolume = new DatasetPermutationBuilder()
    .addLabels([
        Area.VolumeCalculation, Area.ShapeDecomposition, Area.Addition, Area.RectangularPrism,
        Ability.ProcedureExecution, Ability.VisualDecomposition
    ])
    .applyLabelVariants(addedSolids);
const mixedSurface = new DatasetPermutationBuilder()
    .addLabels([
        Area.SurfaceAreaCalculation, Area.ShapeDecomposition, Area.Addition, Area.RectangularPrism,
        Ability.ProcedureExecution, Ability.VisualDecomposition
    ])
    .applyLabelVariants(addedSolids);
const measureSolidDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([[Area.VolumeCalculation], [Area.SurfaceAreaCalculation]])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid], [Area.Cylinder]]);

// 2.7 — Pythagoras and similarity
const measureFigureDigitally = new DatasetPermutationBuilder()
    .addLabels([Scope.DigitalGeometryTool, Ability.ProcedureComposition, Ability.ProcedureExecution])
    .applyLabelVariants([
        [Area.LengthCalculation, Area.PythagoreanTheorem], [Area.LengthCalculation, Area.SimilarityRelation],
        [Area.AngleCalculation, Area.SimilarityRelation]
    ]);

// 3.6 — Proportional values
const findDirectValue = new DatasetPermutationBuilder()
    .addLabels([
        Area.Division, Area.ProportionalScaling, Area.RatioEquivalence, Scope.NumbersWithoutNegatives,
        Scope.RationalNumbers, Ability.ProcedureExecution, Ability.TextualReception
    ]);
const findInverseValue = new DatasetPermutationBuilder()
    .addLabels([Area.InverseProportionalDependence, Ability.ProcedureExecution, Ability.TextualReception]);

// 3.8 — Simple linear equations
const transformEquation = new DatasetPermutationBuilder()
    .addLabels([
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.RationalNumbers, Scope.SingleVariable,
        Ability.ProcedureExecution
    ])
    .applyLabelVariants([[Scope.ExpressionOnOneSide], [Scope.ExpressionOnBothSides]]);

// 5.6 — Chart choices
const digitalChart = new DatasetPermutationBuilder()
    .addLabels([Scope.Spreadsheet, Ability.VisualArticulation, Ability.Interpretation])
    .applyLabelVariants([
        [Area.FrequencyDistribution, Scope.BarGraph], [Area.RelativeFrequency, Scope.PieChart],
        [Area.StatisticalVariable, Scope.TimeSeriesPlot]
    ]);

// 5.8 — Media reports
const mediaDescription = new DatasetPermutationBuilder()
    .addLabels([
        Area.ProbabilityEvent, Scope.ProbabilityRepresentation, Ability.TextualReception, Ability.TextualArticulation
    ]);

export const spec: CompetencyTarget[] = [
    ...toTargets('KMK.ESA22.ie.s7d-interpret-directed-quantity', shared.interpretDirectedQuantity()),
    ...toTargets('KMK.ESA22.ie.s7d-record-directed-quantity', shared.recordDirectedQuantity()),
    ...toTargets('KMK.ESA22.ie.s7d-reference-zero', shared.referenceZero()),
    ...toTargets('KMK.ESA22.ie.t4y-directed-sum', shared.directedSum()),
    ...toTargets('KMK.ESA22.ie.t4y-subtraction-move', shared.subtractionMove()),
    ...toTargets('KMK.ESA22.ie.t4y-partition-product', shared.partitionProduct()),
    ...toTargets('KMK.ESA22.ie.t4y-interpret-division', shared.interpretDivision()),
    ...toTargets('KMK.ESA22.ie.t4x-factor-pairs', shared.factorPairs()),
    ...toTargets('KMK.ESA22.ie.t4x-divisibility', shared.divisibility()),
    ...toTargets('KMK.ESA22.ie.t4x-prime-or-composite', shared.primeOrComposite()),
    ...toTargets('KMK.ESA22.ie.t4x-common-factor', shared.commonFactor()),
    ...toTargets('KMK.ESA22.ie.c3t-efficient-form', shared.efficientForm()),
    ...toTargets('KMK.ESA22.ie.c3t-power-of-ten-estimate', shared.powerOfTenEstimate()),
    ...toTargets('KMK.ESA22.ie.f5h-running-score', shared.runningScore()),
    ...toTargets('KMK.ESA22.ie.f5h-signed-stories', shared.signedStories()),
    ...toTargets('KMK.ESA22.ie.f5h-operation-stories', shared.operationStories()),
    ...toTargets('KMK.ESA22.ie.e2b-interpret-part', shared.interpretPart()),
    ...toTargets('KMK.ESA22.ie.q7t-regroup-sums', shared.regroupSums()),
    ...toTargets('KMK.ESA22.ie.q7t-simplify-products', shared.simplifyProducts()),
    ...toTargets('KMK.ESA22.ie.t7h-benchmark-estimate', shared.estimateFractionCalculation()),
    ...toTargets('KMK.ESA22.ie.t7h-bound-result', shared.boundResult()),
    ...toTargets('KMK.ESA22.ie.c6p-interpret-remainder', shared.interpretRemainder()),
    ...toTargets('KMK.ESA22.ie.e5c-reverse-division', shared.reverseDivision()),
    ...toTargets('KMK.ESA22.ie.z2e-find-part', shared.findPart()),
    ...toTargets('KMK.ESA22.ie.z2e-find-whole', shared.findWhole()),
    ...toTargets('KMK.ESA22.ie.z2e-rate-from-change', shared.rateFromChange()),
    ...toTargets('KMK.ESA22.ie.f3b-evaluate-powers', shared.evaluatePowers()),
    ...toTargets('KMK.ESA22.ie.f3b-evaluate-roots', shared.evaluateRoots()),
    ...toTargets('KMK.ESA22.ie.h5x-written-calculation', shared.writtenCalculation()),
    ...toTargets('KMK.ESA22.ie.t7p-read-length', shared.iterateLengthUnit()),
    ...toTargets('KMK.ESA22.ie.t7p-count-squares', shared.countSquares()),
    ...toTargets('KMK.ESA22.ie.t7p-count-cubes', shared.countCubes()),
    ...toTargets('KMK.ESA22.ie.t7p-fractional-packing', shared.fractionalPacking()),
    ...toTargets('KMK.ESA22.ie.u7y-rescale-direct', shared.convertMeasures()),
    ...toTargets('KMK.ESA22.ie.x4h-benchmark-estimate', shared.estimateWithReference()),
    ...toTargets('KMK.ESA22.ie.v6c-rectangle-area', shared.rectangleArea()),
    ...toTargets('KMK.ESA22.ie.v6c-polygon-perimeter', shared.polygonPerimeter()),
    ...toTargets('KMK.ESA22.ie.v6c-triangle-area', shared.triangleArea()),
    ...toTargets('KMK.ESA22.ie.v6c-circle-measures', shared.circleMeasures()),
    ...toTargets('KMK.ESA22.ie.v6c-rectilinear-area', shared.rectilinearArea()),
    ...toTargets('KMK.ESA22.ie.v9e-prism-volume', shared.prismVolume()),
    ...toTargets('KMK.ESA22.ie.v9e-prism-pyramid-surface', shared.prismPyramidSurface()),
    ...toTargets('KMK.ESA22.ie.v9e-solid-volume', solidVolume),
    ...toTargets('KMK.ESA22.ie.v9e-joined-volume', shared.joinedVolume()),
    ...toTargets('KMK.ESA22.ie.v9e-exposed-faces', shared.exposedFaces()),
    ...toTargets('KMK.ESA22.ie.q9g-read-lengths', shared.readInstrumentLengths()),
    ...toTargets('KMK.ESA22.ie.q9g-measure-angle', shared.measureAngle()),
    ...toTargets('KMK.ESA22.ie.q9g-compute-with-data', shared.computeWithData()),
    ...toTargets('KMK.ESA22.ie.q9g-report-precision', shared.reportPrecision()),
    ...toTargets('KMK.ESA22.ie.q3d-right-length', shared.rightTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.q3d-similar-measures', shared.similarTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.q3d-angle-relations', shared.angleRelations()),
    ...toTargets('KMK.ESA22.ie.r2s-form-expression', shared.formExpression()),
    ...toTargets('KMK.ESA22.ie.r2s-interpret-forms', shared.interpretForms()),
    ...toTargets('KMK.ESA22.ie.t5u-linked-percent', shared.linkedPercent()),
    ...toTargets('KMK.ESA22.ie.t5u-interest-balance', shared.interestBalance(),
        'Find the balance after several years of simple interest on the original principal.'),
    ...toTargets('KMK.ESA22.ie.e9s-read-scale', shared.readScale()),
    ...toTargets('KMK.ESA22.ie.e9s-rescale', shared.rescale()),
    ...toTargets('KMK.ESA22.ie.u6d-model-linear', shared.modelLinear()),
    ...toTargets('KMK.ESA22.ie.u6d-tabulate-and-plot', shared.tabulateAndPlot()),
    ...toTargets('KMK.ESA22.ie.u6d-recover-rule', shared.recoverRule()),
    ...toTargets('KMK.ESA22.ie.p9h-find-direct-value', findDirectValue),
    ...toTargets('KMK.ESA22.ie.q3f-solve-linear-story', shared.solveLinearStory()),
    ...toTargets('KMK.ESA22.ie.q3f-scale-mixture', shared.scaleMixture()),
    ...toTargets('KMK.ESA22.ie.f6a-transform-equation', transformEquation),
    ...toTargets('KMK.ESA22.ie.q6q-determine-features', shared.determineFeatures()),
    ...toTargets('KMK.ESA22.ie.q6q-connect-equation-line', shared.connectEquationLine()),
    ...toTargets('KMK.ESA22.ie.q6q-link-values', shared.linkValues()),
    ...toTargets('KMK.ESA22.ie.h4x-interpret-slope', shared.interpretSlope()),
    ...toTargets('KMK.ESA22.ie.q9f-idealize', shared.idealize()),
    ...toTargets('KMK.ESA22.ie.h4q-predict-plane', shared.predictPlane()),
    ...toTargets('KMK.ESA22.ie.y7f-plot-polygons', shared.plotPolygons()),
    ...toTargets('KMK.ESA22.ie.y7f-plot-rigid', shared.plotRigid()),
    ...toTargets('KMK.ESA22.ie.y9y-net', shared.drawNet()),
    ...toTargets('KMK.ESA22.ie.d2a-quadrilaterals', shared.quadrilaterals()),
    ...toTargets('KMK.ESA22.ie.b7x-symmetry', shared.symmetry()),
    ...toTargets('KMK.ESA22.ie.b7x-congruent', shared.congruent()),
    ...toTargets('KMK.ESA22.ie.b7x-describe-congruence', shared.describeCongruence()),
    ...toTargets('KMK.ESA22.ie.b7x-line-relations', shared.lineRelations()),
    ...toTargets('KMK.ESA22.ie.y7z-right-length', shared.rightTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.y7z-similar-measures', shared.similarTriangleMeasure()),
    ...toTargets('KMK.ESA22.ie.u4s-measured-drawing', shared.measuredDrawing()),
    ...toTargets('KMK.ESA22.ie.u4s-classical-construction', shared.classicalConstruction()),
    ...toTargets('KMK.ESA22.ie.b9b-read-study-table', shared.readStudyTable()),
    ...toTargets('KMK.ESA22.ie.b9b-identify-departures', shared.identifyDepartures()),
    ...toTargets('KMK.ESA22.ie.a7h-run-simulation', shared.runSimulation()),
    ...toTargets('KMK.ESA22.ie.q6r-organize-paired-data', shared.organizePairedData()),
    ...toTargets('KMK.ESA22.ie.q6r-sort-and-graph', shared.sortAndGraph()),
    ...toTargets('KMK.ESA22.ie.v5d-center', shared.interpretCenter()),
    ...toTargets('KMK.ESA22.ie.c7z-draw-bars', shared.drawBars()),
    ...toTargets('KMK.ESA22.ie.c7z-read-bars', shared.readBars()),
    ...toTargets('KMK.ESA22.ie.v3d-observed-rate', shared.observedRate()),
    ...toTargets('KMK.ESA22.ie.x3u-simple-probability', shared.simpleProbability()),

    ...toTargets('KMK.ESA22.ie.h6d-plan-survey', shared.planSurvey(),
        'State whom to ask, write a neutral question admitting varied answers and specify how each answer will be recorded.'),
    ...toTargets('KMK.ESA22.ie.q6r-record-observations',
        shared.recordResults(),
        'Transfer a sequence of readings or responses to a headed table, retaining order and repeated values.'),
    ...toTargets('KMK.ESA22.ie.a7b-critique-framing', shared.critiqueFraming(),
        'Use the axis baselines and counts to explain the impression created, infer a plausible purpose from the headline and describe an effect on readers.'),
    ...toTargets('KMK.ESA22.ie.s7d-use-counts-and-parts',
        shared.useCountsAndParts(),
        'Read how many objects are available and how many equal parts of a measured unit are used. ' +
        'Express both quantities with suitable numerals and units.'),
    ...toTargets('KMK.ESA22.ie.t4y-explain-partial-steps',
        shared.explainPartialSteps(),
        'Show an informal calculation in stages, splitting a term, factor or dividend. ' +
        'Explain how each partial value contributes to the same result.'),
    ...toTargets('KMK.ESA22.ie.t4x-prime-product', shared.primeProduct(),
        'Show repeated factors in a prime product and check the product against the original number.'),
    ...toTargets('KMK.ESA22.ie.c3t-choose-scientific-form',
        shared.chooseScientificForm(),
        'Read the required use, choose a notation and express the same value exactly. ' +
        'Explain the tradeoff between compact comparison and direct reading.'),
    ...toTargets('KMK.ESA22.ie.f5h-change-story', shared.changeStory(),
        'Assign the initial and final readings to the two operands. ' +
        'Describe the setting and explain how reversing the readings changes the sign of the difference in the same unit.'),
    ...toTargets('KMK.ESA22.ie.g4a-need-integers', shared.needIntegers(),
        'Give a pair of natural numbers with a negative difference and explain why it forces a move to integers.'),
    ...toTargets('KMK.ESA22.ie.g4a-need-fractions', shared.needFractions(),
        'Choose nondivisible integer inputs and justify why their quotient lies outside the integers but belongs to the rationals.'),
    ...toTargets('KMK.ESA22.ie.z2e-explain-interest', shared.explainInterest(),
        'Calculate the interest earned over the term and explain why the annual amount stays fixed.'),
    ...toTargets('KMK.ESA22.ie.z2e-justify-share', shared.justifyShare(),
        'Use the marked whole, part and percent scale to explain why an amount corresponds to a given number per hundred.'),

    ...toTargets('KMK.ESA22.ie.e2b-explain-reference-whole',
        shared.explainReferenceWhole(),
        'Give an example partitioning one whole. ' +
        'In the comparison case give two whole sizes and explain why the same fraction describes different amounts. ' +
        'Name the equal parts and the count taken.'),
    ...toTargets('KMK.ESA22.ie.e2b-parts-of-several',
        shared.partsOfSeveral(),
        'Describe an example such as seven fourths assembled across two equal bars. ' +
        'Identify the unit whole, quarters taken and any complete wholes.'),
    ...toTargets('KMK.ESA22.ie.e2b-relative-share',
        shared.relativeShare(),
        'Compare collections with different totals but the same share. ' +
        'Explain how each chosen count relates to its own total.'),
    ...toTargets('KMK.ESA22.ie.f4p-round-for-purpose',
        shared.roundForPurpose(),
        'Read the acceptable error or practical decision, name the coarsest adequate place, round the input and explain why the precision suffices.'),
    ...toTargets('KMK.ESA22.ie.c6p-check-and-interpret',
        shared.checkAndInterpret(),
        'Recompute a proposed value independently, judge its correctness and explain its sign and magnitude against an original reference. ' +
        'In the story case use the required units and named constraint.'),
    ...toTargets('KMK.ESA22.ie.e5c-reverse-addition', shared.reverseAddition(),
        'Give a signed rational example and trace adding then subtracting the same amount, explaining the return to the start.'),
    ...toTargets('KMK.ESA22.ie.e5c-recover-input', shared.undoOperation(),
        'Start from a known result and the operation on the input. ' +
        'Supply the inverse equation, solve for the input and justify the reversal. ' +
        'Multipliers and divisors must be nonzero.'),
    ...toTargets('KMK.ESA22.ie.f3b-explain-power', shared.explainPower(),
        'Translate a supplied positive integer power into equal factors and explain which number is repeated and how many times.'),
    ...toTargets('KMK.ESA22.ie.f3b-explain-root', shared.explainRoot(),
        'Justify the radical value with its defining square or cube. ' +
        'Explain the sign convention and how the index determines the power.'),
    ...toTargets('KMK.ESA22.ie.h5x-select-and-describe',
        shared.selectAndDescribe(),
        'Select an applicable procedure from competing methods for a decimal calculation. ' +
        'Describe its steps in order and justify the placement of the decimal point.'),
    ...toTargets('KMK.ESA22.ie.t7p-contextual-iteration',
        shared.contextualIteration(),
        'Use a strip, floor tile or packing block specified in a story to find the number of repeated units and convert that count to a standard measure using the supplied scale.'),
    ...toTargets('KMK.ESA22.ie.u7y-powered-units', shared.poweredUnits(),
        'Convert a surface or solid measure. Exhibit the square or cube of the linear ratio in the solution.'),
    ...toTargets('KMK.ESA22.ie.u7y-convert-currency',
        shared.convertCurrency(),
        'Give an equivalent price using the requested denomination, preserving cents.'),
    ...toTargets('KMK.ESA22.ie.u7y-convert-turn', shared.convertTurn(),
        'Use 360 degrees per turn to convert a fraction of a turn to degrees or a degree measure to a fraction of a turn.'),
    ...toTargets('KMK.ESA22.ie.v6c-composite-area', shared.compositeArea(),
        'Expose base, height and diameter as needed. ' +
        'Partition the plan, then add nonoverlapping areas using the correct circular fraction.'),
    ...toTargets('KMK.ESA22.ie.v6c-composite-boundary',
        shared.compositeBoundary(),
        'Trace exposed edges and arcs. Exclude joins, recover unlabelled edges and sum the exterior lengths.'),
    ...toTargets('KMK.ESA22.ie.v6c-digital-measure',
        shared.measurePlaneDigitally(),
        'Produce an ordered construction and measurement record, distinguishing a filled region from its boundary. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toTargets('KMK.ESA22.ie.v9e-cylinder-surface',
        shared.cylinderSurface(),
        'Unroll the lateral surface. Use circumference for its width and include both disks in the total.'),
    ...toTargets('KMK.ESA22.ie.v9e-mixed-volume', mixedVolume,
        'Apply each component formula with the correct height, then add nonoverlapping volumes.'),
    ...toTargets('KMK.ESA22.ie.v9e-mixed-surface', mixedSurface,
        'Match the footprints at each join, remove both hidden regions and sum the remaining plane or curved surfaces.'),
    ...toTargets('KMK.ESA22.ie.v9e-digital-measure',
        measureSolidDigitally,
        'Produce an ordered construction and measurement record, distinguishing exposed surface from enclosed volume. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toTargets('KMK.ESA22.ie.q9g-digital-readings',
        shared.digitalReadings(),
        'Read a digital rangefinder from its indicated reference point and record the displayed distance in metres, preserving the decimal places.'),
    ...toTargets('KMK.ESA22.ie.q9g-source-extraction',
        shared.sourceExtraction(),
        'Identify the required dimensions or masses in a printed table or digital specification with distractors. ' +
        'Preserve units and explain what each value measures.'),
    ...toTargets('KMK.ESA22.ie.q9g-evaluate-method',
        shared.evaluateMethod(),
        'Compare the range, resolution and setup with the stated purpose and justify whether the proposed procedure is fit.'),
    ...toTargets('KMK.ESA22.ie.q9g-evaluate-outcome',
        shared.evaluateOutcome(),
        'Compare a computed value with a capacity, clearance or tolerance, then explain whether the conclusion follows in context.'),

    ...toTargets('KMK.ESA22.ie.q3d-digital-measure',
        measureFigureDigitally,
        'Produce an ordered construction and measurement record, constructing the missing segment or angle before checking the measure. ' +
        'Name the selected objects, commands and resulting measure with units.'),
    ...toTargets('KMK.ESA22.ie.r7q-use-roles', shared.useRoles(),
        'Use the stated situation to write a condition for one unknown, an identity over a domain or a relation with a varying input. ' +
        'Identify the letter and allowed values.'),
    ...toTargets('KMK.ESA22.ie.r7q-give-examples', shared.giveExamples(),
        'Invent an example for the named role and state exactly what the letter stands for. ' +
        'Explain what fixes it, what is arbitrary or what may change.'),
    ...toTargets('KMK.ESA22.ie.r2s-rewrite-expression',
        shared.rewriteExpression(),
        'Use the adjustment described in words to complete the given starting-score expression and rewrite it in collected form. ' +
        'Show the transformation and keep the starting value symbolic.'),
    ...toTargets('KMK.ESA22.ie.t5u-percent-tool', shared.percentTool(),
        'Read the rate and base assumptions. ' +
        'Write the cell formulas and resulting amounts for the displayed stages, preserving the original base when required.'),
    ...toTargets('KMK.ESA22.ie.e9s-draw-from-measures',
        shared.drawFromMeasures(),
        'Read the actual dimensions of the park or garden and the scale from prose alone. ' +
        'Draw the footprint on a blank grid. ' +
        'Show a labeled scale key and check the lengths against the given units.'),
    ...toTargets('KMK.ESA22.ie.u6d-put-into-words',
        shared.putIntoWords(),
        'Read the displayed record, name the changing quantities and describe how the output depends on the input. ' +
        'Supply a checkable pair with units.'),
    ...toTargets('KMK.ESA22.ie.u6d-build-records',
        shared.buildRecords(),
        'Read a rule in words, complete the corresponding table and draw the matching plot. ' +
        'For a tool exercise, specify input columns and axes in the supplied graphing panel.'),
    ...toTargets('KMK.ESA22.ie.u6d-transfer-records',
        shared.transferRecords(),
        'Read the plotted values to fill the missing table rows and plot different rows as missing points. ' +
        'In the graphing panel, identify the coordinates and choose the table columns for the plot.'),
    ...toTargets('KMK.ESA22.ie.p9h-classify-dependence',
        shared.classifyDependence(),
        'Use the story conditions to complete the missing data pairs, then show that one ratio and the other product stay constant. ' +
        'Name each relationship.'),
    ...toTargets('KMK.ESA22.ie.p9h-find-inverse-value',
        findInverseValue,
        'A story specifies equal work or distance and one positive input and output. ' +
        'Calculate the invariant product and divide by the new input. ' +
        'State the unit.'),
    ...toTargets('KMK.ESA22.ie.q3f-model-inverse',
        shared.modelInverse(),
        'Choose the quantities and admissible values. ' +
        'Derive a fixed-product equation from constraints such as a fixed route and a new speed. ' +
        'Solve and report the time with units.'),
    ...toTargets('KMK.ESA22.ie.q3f-use-digital-model',
        shared.useDigitalModel(),
        'Select the relevant quantities from the situation. ' +
        'Specify the sheet formula, complete the input and output cells and answer the question with units.'),
    ...toTargets('KMK.ESA22.ie.f6a-solve-by-trials', shared.solveByTrials(),
        'Use successive candidate values in both sides. ' +
        'Record the results, refine the choices and identify equality. ' +
        'Use a bounded search with an attainable exact root. ' +
        'In the sheet, enter formulas for the two sides in adjacent columns and identify the matching row.'),
    ...toTargets('KMK.ESA22.ie.f6a-solve-graphically',
        shared.solveGraphically(),
        'Plot each side on the same scaled axes. ' +
        'Locate the exact intersection, give its input as the solution and check it. ' +
        'For software, specify the two plot entries and intersection output.'),
    ...toTargets('KMK.ESA22.ie.f6a-solve-with-algebra-tool',
        shared.solveWithAlgebraTool(),
        'Fill the missing command and transformed equality in the shown algebra workspace. ' +
        'Preserve the solution while isolating the variable and verify it.'),
    ...toTargets('KMK.ESA22.ie.f6a-compare-methods',
        shared.compareMethods(),
        'For the given equation, required accuracy and available grid, recommend a method and justify how another would differ in precision or effort.'),
    ...toTargets('KMK.ESA22.ie.q6q-identify-parameters',
        shared.identifyParameters(),
        'Mark the coefficient and constant in the rule. ' +
        'Explain which differences in the table and which rise, run and intercept on the graph exhibit them.'),
    ...toTargets('KMK.ESA22.ie.f5p-predict-quantity',
        shared.predictQuantity(),
        'Use a stated input inside the model interval. ' +
        'Evaluate the rule and explain the result with units and sign in the situation.'),
    ...toTargets('KMK.ESA22.ie.f5p-recover-input',
        shared.recoverFunctionInput(),
        'Identify the required output from the situation. ' +
        'Work backward from a stated nonconstant rule, verify the input lies in the model interval and explain its meaning with units.'),
    ...toTargets('KMK.ESA22.ie.b2y-invent-situation',
        shared.inventSituation(),
        'Show only the rule. ' +
        'Name two plausible quantities with units, describe the starting amount and signed change, choose a sensible domain and verify an example. ' +
        'Accept any coherent story.'),
    ...toTargets('KMK.ESA22.ie.y7f-plot-dilation',
        shared.plotDilation(),
        'Show the center and scale factor. Plot all image vertices and join them, preserving rays from the center.'),
    ...toTargets('KMK.ESA22.ie.y7f-plot-digitally',
        shared.plotDigitally(),
        'Provide vertex entries and an ordered transform command plus a labelled image. ' +
        'Verify correspondence between the construction record and the result.'),
    ...toTargets('KMK.ESA22.ie.y9y-identify-net', shared.identifyNet(),
        'Distinguish possible closed solids from the numbers and shapes of faces and the joins on folding.'),

    ...toTargets('KMK.ESA22.ie.q9f-name-features',
        shared.nameFeatures(),
        'Mark a feature on a scene and ask for the geometric name. ' +
        'Show why a corner, direction, edge, opening, face or object fits it.'),
    ...toTargets('KMK.ESA22.ie.q9f-describe-relations',
        shared.describeRelations(),
        'Indicate the relevant edges or faces in a building or street scene. ' +
        'Require their relation in words and cite geometric evidence.'),
    ...toTargets('KMK.ESA22.ie.h4q-predict-space', shared.predictSpace(),
        'Use a directional marker on a solid with a given axis, mirror plane or displacement. ' +
        'Predict the new location and facing of the marker, then explain.'),

    ...toTargets('KMK.ESA22.ie.y9y-construct-model', shared.constructModel(),
        'Build a frame with edges and joins or give a reproducible digital solid with labelled dimensions. ' +
        'Show the correspondence to the specified bases and apex or lateral edges.'),
    ...toTargets('KMK.ESA22.ie.y9y-identify-model', shared.identifyModel(),
        'Use a frame or rendered model to name the solid and identify its base or bases.'),
    ...toTargets('KMK.ESA22.ie.d2a-angles', shared.classifyAngles(),
        'Use a marked angle, including straight and reflex cases, to classify the opening with reference to right and straight angles.'),
    ...toTargets('KMK.ESA22.ie.d2a-triangles',
        shared.classifyTriangles(),
        'Read side and angle markings on the same triangle. ' +
        'State both its side and angle classes and explain each judgment in writing.'),
    ...toTargets('KMK.ESA22.ie.d2a-classify-by-sides',
        shared.classifyBySides(),
        'Use side markings to identify parallelograms, trapezoids and kites. Justify each classification. ' +
        'Include parallelograms among trapezoids because at least one pair of opposite sides is parallel.'),
    ...toTargets('KMK.ESA22.ie.d2a-solids', shared.classifySolids(),
        'Sort varied, tilted examples by defining properties, distinguishing curved surfaces, the number of bases and whether edges meet at an apex.'),
    ...toTargets('KMK.ESA22.ie.b7x-position', shared.describePosition(),
        'Name the relevant lines and explain whether they intersect and how, including the perpendicular case.'),
    ...toTargets('KMK.ESA22.ie.y7z-construct-pythagoras',
        shared.constructPythagoras(),
        'Construct a segment of prescribed squared length from given legs. ' +
        'Retain the right-angle and length marks, then verify the square relation. ' +
        'Leave instrument marks or a reproducible digital command sequence.'),
    ...toTargets('KMK.ESA22.ie.y7z-construct-similarity',
        shared.constructSimilarity(),
        'Construct a similar triangle to scale with corresponding angles and sides marked. ' +
        'Check the common scale factor. ' +
        'Leave instrument marks or a reproducible digital command sequence.'),
    ...toTargets('KMK.ESA22.ie.b9b-analyze-output', shared.analyzeOutput(),
        'Trace the filtered rows or plotted categories and cite the denominator and count that support or refute the claim.'),
    ...toTargets('KMK.ESA22.ie.q6r-digital-records', shared.digitalRecords(),
        'Select the value column, specify a tally formula or grouped counts and draw the chart linked to the indicated source cells.'),
    ...toTargets('KMK.ESA22.ie.a7h-compare-runs', shared.compareRuns(),
        'Use pooled hits and valid trial totals to decide whether an event looks more likely than a stated benchmark. ' +
        'Explain the effect of variation across runs.'),
    ...toTargets('KMK.ESA22.ie.v5d-extremes-range', shared.extremesRange(),
        'Order the observations, identify the least and greatest values, subtract and explain both endpoints and the observed spread in context.'),
    ...toTargets('KMK.ESA22.ie.c7z-draw-sectors', shared.drawSectors(),
        'Use the category shares to partition a circle proportionally and label all sectors.'),
    ...toTargets('KMK.ESA22.ie.c7z-read-sectors', shared.readSectors(),
        'State the share of the whole represented by a labeled sector and explain the denominator.'),
    ...toTargets('KMK.ESA22.ie.c7z-draw-series', shared.drawSeries(),
        'Place dated measurements on labeled axes and join them in time order.'),
    ...toTargets('KMK.ESA22.ie.c7z-read-series', shared.readSeries(),
        'Describe a change and identify its time interval from the joined observations.'),
    ...toTargets('KMK.ESA22.ie.c7z-digital-chart', digitalChart,
        'Mark source cells and chart settings, sketch the resulting chart and interpret a requested feature in terms of its source values.'),
    ...toTargets('KMK.ESA22.ie.g6y-specify-random-event',
        shared.specifyRandomEvent(),
        'Name the repeatable situation, its possible outcomes and the outcomes that constitute the event.'),
    ...toTargets('KMK.ESA22.ie.g6y-media-description', mediaDescription,
        'Read a short forecast or risk headline, specify whose event over what interval is represented and restate its likelihood without implying certainty.'),
    ...toTargets('KMK.ESA22.ie.v3d-stability', shared.stability(),
        'Compare the spread of estimates across repeated small and large batches under one fixed chance model. ' +
        'Explain why more trials usually help and why an individual estimate can still move away.'),
    ...toTargets('KMK.ESA22.ie.x3u-weighted-event', shared.weightedEvent(),
        'Select the outcomes that constitute the event and add their supplied weights.'),
    ...toTargets('KMK.ESA22.ie.x3u-digital-probability',
        shared.digitalProbability(),
        'Complete the formula for a highlighted spreadsheet cell using the relevant outcome rows, then report the event probability.')
];

// Recheck pending identities across stages when their shared packages become active.
export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos('KMK.ESA22.ie.u7y-choose-unit', shared.chooseMeasurementUnit(), packages.measurementUnitChoice,
        'Choose a scale suited to the purpose, including euros versus cents and degrees versus fractions of a turn. ' +
        'Explain how the size of the unit affects the numerical value.'),
    ...toImplementationTodos('KMK.ESA22.ie.x4h-check-with-benchmark',
        shared.checkWithBenchmark(), packages.everydayMeasureBenchmarks,
        'Supply a familiar reference and its typical size or duration. Use it to estimate and judge a proposed measurement.'),

    ...toImplementationTodos('KMK.ESA22.ie.y9y-draw-oblique-projection',
        packages.drawObliqueProjection(), packages.obliqueSolidRepresentations,
        'Use the front face in true shape and the supplied receding direction and depth scale to draw a prism or pyramid. Label the relevant vertices and distinguish visible from hidden edges.'),
    ...toImplementationTodos('KMK.ESA22.ie.y9y-read-oblique-drawing',
        packages.readObliqueDrawing(), packages.obliqueSolidRepresentations,
        'Use the front face and receding edges in the drawing to identify the solid, its base or bases, and the hidden faces.'),
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [
    {
        standardId: 'KMK.ESA22.ie.f5h',
        title: 'Calculate entirely mentally',
        description: 'A written result or explanation cannot establish whether the learner used paper or a calculator. ' +
        'Retain the result and observable strategy in separate exercises.'
    },
    {
        standardId: 'KMK.ESA22.ie.q9g',
        title: 'Take measurements independently',
        description: 'A static artifact cannot establish which locations were sampled, whether the instrument was aligned or tared, or whether the learner operated the device independently.'
    },
    {
        standardId: 'KMK.ESA22.ie.q6r',
        title: 'Collect data in the field',
        description: 'A completed record can be checked for structure. ' +
        'It cannot verify that the learner collected these measurements, contacted people or retrieved records independently.'
    },
    {
        standardId: 'KMK.ESA22.ie.v3d',
        title: 'Conduct physical random trials',
        description: 'An image can support an estimate from a recorded sequence. ' +
        'It cannot establish that the learner performed the trials fairly or recorded them as they occurred.'
    }
];

// A declaration contains the entire family, including later stages.
export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['KMK.ESA22.ie.y9y-construct-model', 'KMK.MSA22.im.r2a-construct-model'],
        reason: 'Both construct dimensioned prism and pyramid models from stated constraints using sticks and joints or a digital workspace.'
    },
    {
        targets: ['KMK.ESA22.ie.y9y-identify-model', 'KMK.MSA22.im.r2a-identify-model'],
        reason: 'Both identify prism or pyramid families and their defining bases from a dimensioned model.'
    },
    {
        targets: ['KMK.ESA22.ie.d2a-angles', 'KMK.MSA22.im.q7p-angles'],
        reason: 'Both classify the marked opening using right and straight angles as benchmarks.'
    },
    {
        targets: ['KMK.ESA22.ie.d2a-triangles', 'KMK.MSA22.im.q7p-triangles'],
        reason: 'Both classify one triangle by its side lengths and separately by its angle sizes.'
    },
    {
        targets: ['KMK.ESA22.ie.d2a-classify-by-sides', 'KMK.MSA22.im.q7p-classify-by-sides'],
        reason: 'Both use the same parallel-side and adjacent equal-side properties, with parallelograms included among trapezoids.'
    },
    {
        targets: ['KMK.ESA22.ie.d2a-solids', 'KMK.MSA22.im.q7p-solids'],
        reason: 'Both sort tilted examples into the same solid families using bases, vertices and curved surfaces.'
    },
    {
        targets: ['KMK.ESA22.ie.b7x-position', 'KMK.MSA22.im.p5g-position'],
        reason: 'Both name two lines and describe whether they run parallel or meet at a right or non-right angle.'
    },
    {
        targets: ['KMK.ESA22.ie.y7z-construct-pythagoras', 'KMK.MSA22.im.d9y-construct-pythagoras'],
        reason: 'Both construct the hypotenuse from the stated perpendicular legs and verify the specified squared length using the Pythagorean theorem.'
    },
    {
        targets: ['KMK.ESA22.ie.y7z-construct-similarity', 'KMK.MSA22.im.d9y-construct-similarity'],
        reason: 'Both construct a scaled triangle from the given original and verify the common factor and corresponding angles.'
    },
    {
        targets: ['KMK.ESA22.ie.b9b-analyze-output', 'KMK.MSA22.im.t6x-analyze-output'],
        reason: 'Both interpret the same survey summaries using the filtered denominator and relevant category counts.'
    },
    {
        targets: ['KMK.ESA22.ie.q6r-digital-records', 'KMK.MSA22.im.r6x-digital-records'],
        reason: 'Both link survey records to a spreadsheet tally and chart with the correct source range.'
    },
    {
        targets: ['KMK.ESA22.ie.a7h-compare-runs', 'KMK.MSA22.im.e2q-compare-runs', 'KMK.AHR12.l1.g7x-compare-runs'],
        reason: 'All three compare repeated simulation runs, calculate a pooled estimate and interpret the decision against the same stated benchmark.'
    },
    {
        targets: ['KMK.ESA22.ie.v5d-extremes-range', 'KMK.MSA22.im.t4e-extremes-range'],
        reason: 'Both identify the least and greatest observations, calculate their difference and interpret all three quantities in context.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-draw-sectors', 'KMK.MSA22.im.b9f-draw-sectors'],
        reason: 'Both draw and label a proportional sector for each category in the same whole.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-read-sectors', 'KMK.MSA22.im.b9f-read-sectors'],
        reason: 'Both interpret a marked sector as a share of the complete circle and explain the denominator.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-draw-series', 'KMK.MSA22.im.b9f-draw-series'],
        reason: 'Both plot all dated observations with their units and join the points chronologically.'
    },
    {
        targets: ['KMK.ESA22.ie.c7z-read-series', 'KMK.MSA22.im.b9f-read-series'],
        reason: 'Both compare dated values at the endpoints of a stated interval and interpret the measured change.'
    },
    {
        targets: ['KMK.ESA22.ie.g6y-specify-random-event', 'KMK.MSA22.im.t3z-specify-random-event'],
        reason: 'Both specify the repeatable experiment, list its possible outcomes and select the outcomes in the event.'
    },
    {
        targets: ['KMK.ESA22.ie.v3d-stability', 'KMK.MSA22.im.u2a-stability'],
        reason: 'Both compare the variation among observed proportions for two trial counts under the same fixed chance model.'
    },
    {
        targets: ['KMK.ESA22.ie.x3u-weighted-event', 'KMK.MSA22.im.g9h-weighted-event'],
        reason: 'Both identify all outcomes in the event and add their supplied exact probabilities.'
    },
    {
        targets: ['KMK.ESA22.ie.x3u-digital-probability', 'KMK.MSA22.im.g9h-digital-probability'],
        reason: 'Both enter spreadsheet formulas referencing the outcome-weight cells to obtain the event probability.'
    },
    {
        targets: ['KMK.ESA22.ie.q9f-name-features', 'KMK.MSA22.im.x9g-name-features'],
        reason: 'Both identify and name the same seven marked geometric features in familiar scenes.'
    },
    {
        targets: ['KMK.ESA22.ie.q9f-describe-relations', 'KMK.MSA22.im.x9g-describe-relations'],
        reason: 'Both describe how the marked paths meet or run parallel and point to the geometric evidence in the scene.'
    },
    {
        targets: ['KMK.ESA22.ie.h4q-predict-space', 'KMK.MSA22.im.p6d-predict-space'],
        reason: 'Both predict the position and facing of the same directional marker after a specified three-dimensional motion.'
    },
    {
        targets: ['KMK.MSA22.im.t7d-digital-measure', 'KMK.MSA22.im.d9y-digital-measure'],
        reason: 'Both require the same nine theorem or side-ratio constructions, calculations and digital measurements in the same units.'
    },
    {
        targets: ['KMK.ESA22.ie.r7q-use-roles', 'KMK.MSA22.im.p3h-use-roles'],
        reason: 'Both select and use a particular unknown, a general number or a varying quantity according to the given situation.'
    },
    {
        targets: ['KMK.ESA22.ie.r7q-give-examples', 'KMK.MSA22.im.p3h-give-examples'],
        reason: 'Both give an example for the requested role and show its allowed values and their meaning.'
    },
    {
        targets: ['KMK.ESA22.ie.r2s-rewrite-expression', 'KMK.MSA22.im.u9b-rewrite-expression'],
        reason: 'Both distribute and collect a contextual score expression and explain the terms that preserve its meaning.'
    },
    {
        targets: ['KMK.ESA22.ie.t5u-percent-tool', 'KMK.MSA22.im.z9g-percent-tool'],
        reason: 'Both link successive percentage formulas to their appropriate reference amounts in a spreadsheet.'
    },
    {
        targets: ['KMK.ESA22.ie.e9s-draw-from-measures', 'KMK.MSA22.im.z4t-draw-from-measures'],
        reason: 'Both convert stated actual lengths to a common drawing scale and construct the resulting floor plan.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-put-into-words', 'KMK.MSA22.im.z6g-put-into-words'],
        reason: 'Both describe how the output of the same everyday function varies with its input from a table or plot.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-build-records', 'KMK.MSA22.im.z6g-build-records'],
        reason: 'Both translate a given function in words to a completed table and plot, on paper or with the spreadsheet.'
    },
    {
        targets: ['KMK.ESA22.ie.u6d-transfer-records', 'KMK.MSA22.im.z6g-transfer-records'],
        reason: 'Both transfer the same input-output pairs between a partly completed table and plot while preserving units and axes.'
    },
    {
        targets: ['KMK.ESA22.ie.p9h-classify-dependence', 'KMK.MSA22.im.a5h-classify-dependence'],
        reason: 'Both classify the two contexts by testing a constant quotient or product against the displayed pairs.'
    },
    {
        targets: ['KMK.ESA22.ie.q3f-model-inverse', 'KMK.MSA22.im.f5q-model-inverse', 'KMK.AHR12.l1.p9a-model-inverse'],
        reason: 'All three identify the fixed quantity, model the two varying quantities with a fixed product and interpret the solved value.'
    },
    {
        targets: ['KMK.ESA22.ie.q3f-use-digital-model', 'KMK.MSA22.im.f5q-use-digital-model'],
        reason: 'Both translate the same three dependence types to spreadsheet formulas and interpret the requested output with its unit.'
    },
    {
        targets: ['KMK.ESA22.ie.f6a-solve-by-trials', 'KMK.MSA22.im.h9r-solve-by-trials'],
        reason: 'Both compare successive exact trial inputs until the two linear expressions agree, on paper or with the spreadsheet.'
    },
    {
        targets: ['KMK.ESA22.ie.f6a-solve-graphically', 'KMK.MSA22.im.h9r-solve-graphically'],
        reason: 'Both solve by locating the exact intersection on common axes and checking its input in both expressions.'
    },
    {
        targets: ['KMK.ESA22.ie.f6a-solve-with-algebra-tool', 'KMK.MSA22.im.h9r-solve-with-algebra-tool'],
        reason: 'Both use digital algebra commands to isolate the variable through equivalent equations and check the solution.'
    },
    {
        targets: ['KMK.ESA22.ie.f6a-compare-methods', 'KMK.MSA22.im.h9r-compare-methods', 'KMK.AHR12.l1.b3c-compare-methods'],
        reason: 'All three recommend a linear equation method under the same accuracy and grid constraints and explain the tradeoff.'
    },
    {
        targets: ['KMK.ESA22.ie.q6q-identify-parameters', 'KMK.MSA22.im.g5s-identify-parameters'],
        reason: 'Both connect the same affine rate and intercept across the equation, table and plot.'
    },
    {
        targets: ['KMK.ESA22.ie.f5p-predict-quantity', 'KMK.MSA22.im.c6d-predict-quantity', 'KMK.AHR12.l1.p9a-predict-quantity'],
        reason: 'All three evaluate a supplied affine model at an admissible input and interpret the value and sign in context.'
    },
    {
        targets: ['KMK.ESA22.ie.f5p-recover-input', 'KMK.MSA22.im.c6d-recover-input', 'KMK.AHR12.l1.p9a-recover-input'],
        reason: 'All three invert a nonconstant affine model, check its allowed interval and report the input with its unit.'
    },
    {
        targets: ['KMK.ESA22.ie.b2y-invent-situation', 'KMK.MSA22.im.z9t-invent-situation'],
        reason: 'Both invent a context that supports the given affine rate, intercept and domain.'
    },
    {
        targets: ['KMK.ESA22.ie.y7f-plot-dilation', 'KMK.MSA22.im.r2c-plot-dilation'],
        reason: 'Both construct and label the complete image from a given dilation center and scale factor.'
    },
    {
        targets: ['KMK.ESA22.ie.y7f-plot-digitally', 'KMK.MSA22.im.r2c-plot-digitally'],
        reason: 'Both enter vertices, run a coordinate transformation and check a correspondence in the resulting image.'
    },
    {
        targets: ['KMK.ESA22.ie.y9y-identify-net', 'KMK.MSA22.im.r2a-identify-net'],
        reason: 'Both identify a closed prism or pyramid from the same types of faces and verify which boundary edges join.'
    },
    {
        targets: ['KMK.ESA22.ie.e2b-explain-reference-whole', 'KMK.MSA22.im.r4d-explain-reference-whole'],
        reason: 'Both compare equal written fractions based on different reference wholes and explain the different quantities.'
    },
    {
        targets: ['KMK.ESA22.ie.e2b-parts-of-several', 'KMK.MSA22.im.r4d-parts-of-several'],
        reason: 'Both split and regroup equal parts of several wholes to determine the fractional amount.'
    },
    {
        targets: ['KMK.ESA22.ie.e2b-relative-share', 'KMK.MSA22.im.r4d-relative-share'],
        reason: 'Both compare shares with different group sizes and justify the ordering relative to their reference totals.'
    },
    {
        targets: ['KMK.ESA22.ie.f4p-round-for-purpose', 'KMK.MSA22.im.b4p-round-for-purpose'],
        reason: 'Both compare candidate precision levels with the tolerance or reporting purpose stated in the same context.'
    },
    {
        targets: ['KMK.ESA22.ie.c6p-check-and-interpret', 'KMK.MSA22.im.h3q-check-and-interpret'],
        reason: 'Both check the exact rational result under the given constraints and interpret its meaning in the stated situation or relation.'
    },
    {
        targets: ['KMK.ESA22.ie.e5c-reverse-addition', 'KMK.MSA22.im.d7d-reverse-addition'],
        reason: 'Both explain why subtracting the stated rational increase reverses an earlier addition.'
    },
    {
        targets: ['KMK.ESA22.ie.e5c-recover-input', 'KMK.MSA22.im.d7d-recover-input'],
        reason: 'Both recover a rational input from its stated output using the inverse operation and verify the result by substitution.'
    },
    {
        targets: ['KMK.ESA22.ie.f3b-explain-power', 'KMK.MSA22.im.c6y-explain-power'],
        reason: 'Both distinguish base and exponent and justify the power by writing repeated factors.'
    },
    {
        targets: ['KMK.ESA22.ie.f3b-explain-root', 'KMK.MSA22.im.c6y-explain-root'],
        reason: 'Both identify a square or cube root using the corresponding exact power and explain how the index determines the power.'
    },
    {
        targets: ['KMK.ESA22.ie.h5x-select-and-describe', 'KMK.MSA22.im.a6r-select-and-describe'],
        reason: 'Both choose and explain a decimal calculation method suited to the positions and values of the supplied operands.'
    },
    {
        targets: ['KMK.ESA22.ie.t7p-contextual-iteration', 'KMK.MSA22.im.h5b-contextual-iteration'],
        reason: 'Both use repeated congruent length, area or volume units without gaps or overlaps and relate the informal count to a named standard unit.'
    },
    {
        targets: ['KMK.ESA22.ie.u7y-powered-units', 'KMK.MSA22.im.r4u-powered-units'],
        reason: 'Both derive and apply the squared or cubed conversion factor from the common linear factor.'
    },
    {
        targets: ['KMK.ESA22.ie.u7y-convert-currency', 'KMK.MSA22.im.r4u-convert-currency'],
        reason: 'Both convert the same euro and cent denominations by applying the fixed factor of one hundred.'
    },
    {
        targets: ['KMK.ESA22.ie.u7y-convert-turn', 'KMK.MSA22.im.r4u-convert-turn'],
        reason: 'Both convert a fraction of a turn and its equivalent degree measure by using the common full-turn relation.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-composite-area', 'KMK.MSA22.im.s9z-composite-area'],
        reason: 'Both partition the same composite plane region and combine the areas of its component shapes.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-composite-boundary', 'KMK.MSA22.im.s9z-composite-boundary'],
        reason: 'Both sum the same exterior boundary and account for shared internal segments in the decomposition.'
    },
    {
        targets: ['KMK.ESA22.ie.v6c-digital-measure', 'KMK.MSA22.im.s9z-digital-measure'],
        reason: 'Both construct and use the same digital length, area and boundary measurements, and check readings against the constructed figure.'
    },
    {
        targets: ['KMK.ESA22.ie.v9e-cylinder-surface', 'KMK.MSA22.im.a5s-cylinder-surface'],
        reason: 'Both unroll a cylinder, relate the mantle width to the circumference of its circular bases and calculate its total surface.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-digital-readings', 'KMK.MSA22.im.d4p-digital-readings'],
        reason: 'Both interpret the displayed laser reading and its reference edge with the proper unit and display precision.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-source-extraction', 'KMK.MSA22.im.d4p-source-extraction'],
        reason: 'Both isolate the needed observations and units from the same length or mass measurement log.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-evaluate-method', 'KMK.MSA22.im.d4p-evaluate-method'],
        reason: 'Both judge the same measuring setup by its range, resolution and suitability for the stated purpose.'
    },
    {
        targets: ['KMK.ESA22.ie.q9g-evaluate-outcome', 'KMK.MSA22.im.d4p-evaluate-outcome'],
        reason: 'Both decide whether a measured outcome meets the stated requirement and discuss what the measuring precision permits.'
    },
    {
        targets: ['KMK.P22.i1.b7a-plan-survey', 'KMK.ESA22.ie.h6d-plan-survey'],
        reason: 'Both plan a sample by selecting respondents, posing a neutral question and specifying how to record comparable responses. Collecting responses belongs to the separate observation task.'
    },
    {
        targets: ['KMK.P22.i1.b7a-record-results', 'KMK.ESA22.ie.q6r-record-observations', 'KMK.MSA22.im.r6x-record-observations'],
        reason: 'All three transfer individual observations into a headed log in sequence, retaining repeated readings as separate rows. Digital aggregation and analysis stay separate.'
    },
    {
        targets: ['KMK.ESA22.ie.a7b-critique-framing', 'KMK.MSA22.im.u5b-critique-framing'],
        reason: 'Both compare chart baselines for the same counts, infer a plausible purpose for the headline and describe its potential effect on readers.'
    },
    {
        targets: ['KMK.P22.i1.g9x-count-combinations', 'KMK.MSA22.im.d7z-count-combinations'],
        reason: 'Both enumerate and count the complete product of two sets of everyday choices, keeping each pair once. Formal counting rules are outside these definitions.'
    },
    {
        targets: ['KMK.ESA22.ie.s7d-use-counts-and-parts', 'KMK.MSA22.im.f7t-use-counts-and-parts'],
        reason: 'Both express the whole-object count and the measured fraction of an equal-part unit from one situation. Each quantity keeps its own unit.'
    },
    {
        targets: ['KMK.ESA22.ie.t4y-explain-partial-steps', 'KMK.MSA22.im.a4x-explain-partial-steps'],
        reason: 'Both explain how the stages of a split calculation recombine to the same exact rational result across the four operations.'
    },
    {
        targets: ['KMK.ESA22.ie.t4x-prime-product', 'KMK.MSA22.im.d3q-prime-product'],
        reason: 'Both write a composite as a product of primes with multiplicity and verify the product against the original number.'
    },
    {
        targets: ['KMK.ESA22.ie.c3t-choose-scientific-form', 'KMK.MSA22.im.e2b-choose-scientific-form'],
        reason: 'Both choose ordinary decimal or scientific notation for a stated communication purpose and express the same value exactly.'
    },
    {
        targets: ['KMK.ESA22.ie.f5h-change-story', 'KMK.MSA22.im.q7y-change-story'],
        reason: 'Both assign initial and final readings to a rational difference and explain how reversing the readings reverses its sign in the same unit.'
    },
    {
        targets: ['KMK.ESA22.ie.g4a-need-integers', 'KMK.MSA22.im.v5r-need-integers'],
        reason: 'Both use a negative difference of natural numbers to show why the integers are needed for subtraction.'
    },
    {
        targets: ['KMK.ESA22.ie.g4a-need-fractions', 'KMK.MSA22.im.v5r-need-fractions'],
        reason: 'Both supply an integer division with a noninteger quotient and justify that the exact quotient is rational.'
    },
    {
        targets: ['KMK.ESA22.ie.z2e-explain-interest', 'KMK.MSA22.im.b3c-explain-interest'],
        reason: 'Both compute the interest earned over a term and explain that each year uses the same fixed starting principal and annual rate.'
    },
    {
        targets: ['KMK.ESA22.ie.z2e-justify-share', 'KMK.MSA22.im.b3c-justify-share'],
        reason: 'Both explain the percentage using a marked reference whole, corresponding amount and common bar scale.'
    },
    {
        targets: [
            'KMK.P22.i1.x2f-count-squares',
            'KMK.ESA22.ie.t7p-count-squares',
            'KMK.MSA22.im.h5b-count-squares'
        ],
        reason: 'Every stage counts unit squares on the same tilings. Explaining a square unit and choosing units ' +
            'stay separate.'
    },
    {
        targets: [
            'KMK.P22.i1.x2f-count-cubes',
            'KMK.ESA22.ie.t7p-count-cubes',
            'KMK.MSA22.im.h5b-count-cubes'
        ],
        reason: 'All three stages count unit cubes in the same packings. Computing volume from dimensions is a ' +
            'different task.'
    },
    {
        targets: [
            'KMK.P22.i1.f3r-convert-measures',
            'KMK.ESA22.ie.u7y-rescale-direct',
            'KMK.MSA22.im.r4u-rescale-direct'
        ],
        reason: 'Each converts a given measure by a power of ten or a factor of sixty. Unit choice, currency and ' +
            'powered units stay separate.'
    },
    {
        targets: [
            'KMK.P22.i1.d2a-estimate-with-reference',
            'KMK.ESA22.ie.x4h-benchmark-estimate',
            'KMK.MSA22.im.c2a-benchmark-estimate'
        ],
        reason: 'Each estimate uses the same pictured reference at a stated scale. Independent recall and ' +
            'plausibility checks stay separate.'
    },
    {
        targets: [
            'KMK.ESA22.ie.q3d-right-length',
            'KMK.ESA22.ie.y7z-right-length',
            'KMK.MSA22.im.t7d-right-length',
            'KMK.MSA22.im.d9y-right-length'
        ],
        reason: 'All four tasks find the missing leg or hypotenuse using the Pythagorean theorem. Constructions, ' +
            'proofs and trigonometry stay separate.'
    },
    {
        targets: [
            'KMK.ESA22.ie.q3d-similar-measures',
            'KMK.ESA22.ie.y7z-similar-measures',
            'KMK.MSA22.im.t7d-similar-measures',
            'KMK.MSA22.im.d9y-similar-measures'
        ],
        reason: 'Each uses AA, SAS or SSS similarity to recover a corresponding side or angle. Constructing ' +
            'similar figures and proving similarity stay separate.'
    }
];
